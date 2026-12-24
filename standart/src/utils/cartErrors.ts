import {
  APIErrorCode,
  IkasCartOperationResult,
  IkasProduct,
  IkasStorefrontConfig,
} from "@ikas/bp-storefront";

/**
 * Customer-facing texts for failed cart operations. They are Header props
 * ("Sepet Çekmecesi > Hata Mesajları"), so the store owner edits them in one
 * place: every component that changes the cart reports its failure with
 * `runCartOperation` and the Header shows the message.
 */
export interface CartErrorTexts {
  /** General message: every failure without a text of its own. */
  cartErrorMessage?: string;
  /** `{max}` is replaced with the product's per-cart maximum, when known. */
  cartMaxQuantityErrorText?: string;
  /** `{min}` is replaced with the product's per-cart minimum, when known. */
  cartMinQuantityErrorText?: string;
  cartLineLimitErrorText?: string;
  cartProductUnavailableErrorText?: string;
  cartOutOfStockErrorText?: string;
  cartOptionsErrorText?: string;
  cartLoginRequiredErrorText?: string;
  cartAccountDisabledErrorText?: string;
  cartNotOpenErrorText?: string;
  cartInvalidEmailErrorText?: string;
}

export const DEFAULT_CART_ERROR_TEXTS: Required<CartErrorTexts> = {
  cartErrorMessage: "Bir hata oluştu. Lütfen tekrar deneyin.",
  cartMaxQuantityErrorText: "Bu üründen sepetinize daha fazla ekleyemezsiniz.",
  cartMinQuantityErrorText: "Bu üründen daha az adet satın alamazsınız.",
  cartLineLimitErrorText: "Sepetinize daha fazla farklı ürün eklenemez.",
  cartProductUnavailableErrorText: "Bu ürün şu anda satışta değil.",
  cartOutOfStockErrorText: "Bu ürün stokta yok.",
  cartOptionsErrorText: "Lütfen ürün seçeneklerini doldurun.",
  cartLoginRequiredErrorText: "Devam etmek için lütfen giriş yapın.",
  cartAccountDisabledErrorText: "Hesabınız devre dışı. Lütfen mağazayla iletişime geçin.",
  cartNotOpenErrorText: "Sepetiniz değişti. Sayfayı yenileyip tekrar deneyin.",
  cartInvalidEmailErrorText:
    "Hesabınızdaki e-posta adresi geçersiz. Lütfen hesap bilgilerinizi güncelleyin.",
};

export interface CartQuantityLimits {
  min?: number | null;
  max?: number | null;
}

/** Per-cart quantity limits of a product on the active sales channel. */
export function getProductCartLimits(product: IkasProduct): CartQuantityLimits {
  const channel = product.salesChannels?.find(
    (sc) => sc.id === IkasStorefrontConfig.salesChannelId,
  );
  return {
    min: channel?.minQuantityPerCart,
    max: channel?.maxQuantityPerCart,
  };
}

function getTextKey(code: APIErrorCode): keyof CartErrorTexts | undefined {
  switch (code) {
    case APIErrorCode.MAX_QUANTITY_PER_CART_LIMIT_REACHED:
      return "cartMaxQuantityErrorText";
    case APIErrorCode.MIN_QUANTITY_PER_CART_NOT_MET:
      return "cartMinQuantityErrorText";
    case APIErrorCode.CART_LINE_LIMIT_REACHED:
      return "cartLineLimitErrorText";
    case APIErrorCode.VARIANT_NOT_FOUND:
      return "cartProductUnavailableErrorText";
    case APIErrorCode.VARIANT_OPTION_IS_REQUIRED:
    case APIErrorCode.OPTION_VALUE_NOT_FOUND:
    case APIErrorCode.OPTIONS_NOT_FOUND:
      return "cartOptionsErrorText";
    case APIErrorCode.CUSTOMER_LOGIN_REQUIRED:
    case APIErrorCode.LOGIN_REQUIRED:
      return "cartLoginRequiredErrorText";
    case APIErrorCode.CUSTOMER_ACCOUNT_DISABLED:
      return "cartAccountDisabledErrorText";
    case APIErrorCode.CART_NOT_OPEN:
      return "cartNotOpenErrorText";
    case APIErrorCode.EMAIL_VALIDATION_ERROR:
      return "cartInvalidEmailErrorText";
    default:
      // Never a specific message here: an unknown code gets the general one.
      return undefined;
  }
}

/**
 * Message for a failed cart operation. The first recognized code wins; unknown
 * codes, an empty `errorCodes` and a thrown request (no `result`) all get the
 * general message. Returns null when the global `loginRequiredCallback` has
 * already handled the failure. `response.errors` is never shown: it holds
 * technical, untranslated backend texts.
 */
export function getCartErrorMessage(
  result: IkasCartOperationResult | undefined,
  texts: CartErrorTexts,
  limits?: CartQuantityLimits,
): string | null {
  const textOf = (key: keyof CartErrorTexts) =>
    texts[key] || DEFAULT_CART_ERROR_TEXTS[key];
  const generalMessage = textOf("cartErrorMessage");

  if (result?.validationError === "INSUFFICIENT_STOCK") {
    return textOf("cartOutOfStockErrorText");
  }
  if (result?.validationError === "INVALID_PRODUCT_OPTION_VALUES") {
    return textOf("cartOptionsErrorText");
  }

  for (const code of result?.response?.errorCodes ?? []) {
    const key = getTextKey(code);
    if (!key) continue;

    if (
      code === APIErrorCode.LOGIN_REQUIRED &&
      IkasStorefrontConfig.loginRequiredCallback
    ) {
      return null;
    }

    const message = textOf(key)
      .replace("{max}", () => String(limits?.max ?? "{max}"))
      .replace("{min}", () => String(limits?.min ?? "{min}"));
    // A limit that is not known must not leave a raw placeholder on screen.
    return /\{(max|min)\}/.test(message) ? generalMessage : message;
  }

  return generalMessage;
}

export const CART_ERROR_EVENT = "ikas:cart:error";

export interface CartErrorEventDetail {
  result?: IkasCartOperationResult;
  limits?: CartQuantityLimits;
}

/**
 * Run a cart operation and report a failure to the Header, which shows the
 * message. Returns true only on success: open the cart drawer or go to
 * checkout only then.
 */
export async function runCartOperation(
  operation: () => Promise<IkasCartOperationResult>,
  limits?: CartQuantityLimits,
): Promise<boolean> {
  let result: IkasCartOperationResult | undefined;
  try {
    result = await operation();
  } catch {
    // result stays undefined → general message
  }
  if (result?.success) return true;

  const detail: CartErrorEventDetail = { result, limits };
  window.dispatchEvent(new CustomEvent(CART_ERROR_EVENT, { detail }));
  return false;
}
