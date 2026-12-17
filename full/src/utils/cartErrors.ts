import {
  APIErrorCode,
  IkasCartOperationResult,
  IkasStorefrontConfig,
} from "@ikas/bp-storefront";
import type { CartQuantityLimits } from "./cartLimits";
import { showToast } from "./toast";

/**
 * Customer-facing texts for failed cart operations. The names match the props
 * of every component that changes the cart, so a component passes its own
 * `props` as the texts.
 */
export interface CartErrorTexts {
  /** General message: every failure without a text of its own. */
  errorMessage?: string;
  /** `{max}` is replaced with the product's per-cart maximum. */
  maxQuantityErrorText?: string;
  /** `{min}` is replaced with the product's per-cart minimum. */
  minQuantityErrorText?: string;
  cartLineLimitErrorText?: string;
  productUnavailableErrorText?: string;
  outOfStockErrorText?: string;
  optionSetErrorMessage?: string;
  loginRequiredErrorText?: string;
  accountDisabledErrorText?: string;
  cartNotOpenErrorText?: string;
  invalidEmailErrorText?: string;
}

const DEFAULT_TEXTS: Required<CartErrorTexts> = {
  errorMessage: "Something went wrong. Please try again.",
  maxQuantityErrorText: "You can add at most {max} of this product to your cart",
  minQuantityErrorText: "You must buy at least {min} of this product",
  cartLineLimitErrorText: "No more different products can be added to your cart",
  productUnavailableErrorText: "This product is currently not for sale",
  outOfStockErrorText: "This product is out of stock",
  optionSetErrorMessage: "Please fill in the required options",
  loginRequiredErrorText: "Please sign in to continue",
  accountDisabledErrorText:
    "Your account is disabled. Please contact the store.",
  cartNotOpenErrorText:
    "Your cart has changed. Refresh the page and try again.",
  invalidEmailErrorText:
    "The email address on your account is invalid. Please update your account details.",
};

function getTextKey(code: APIErrorCode): keyof CartErrorTexts | undefined {
  switch (code) {
    case APIErrorCode.MAX_QUANTITY_PER_CART_LIMIT_REACHED:
      return "maxQuantityErrorText";
    case APIErrorCode.MIN_QUANTITY_PER_CART_NOT_MET:
      return "minQuantityErrorText";
    case APIErrorCode.CART_LINE_LIMIT_REACHED:
      return "cartLineLimitErrorText";
    case APIErrorCode.VARIANT_NOT_FOUND:
      return "productUnavailableErrorText";
    case APIErrorCode.VARIANT_OPTION_IS_REQUIRED:
    case APIErrorCode.OPTION_VALUE_NOT_FOUND:
    case APIErrorCode.OPTIONS_NOT_FOUND:
      return "optionSetErrorMessage";
    case APIErrorCode.CUSTOMER_LOGIN_REQUIRED:
    case APIErrorCode.LOGIN_REQUIRED:
      return "loginRequiredErrorText";
    case APIErrorCode.CUSTOMER_ACCOUNT_DISABLED:
      return "accountDisabledErrorText";
    case APIErrorCode.CART_NOT_OPEN:
      return "cartNotOpenErrorText";
    case APIErrorCode.EMAIL_VALIDATION_ERROR:
      return "invalidEmailErrorText";
    default:
      // Never a specific message here: an unknown code gets the general one.
      return undefined;
  }
}

/**
 * Message for a failed cart operation. The first recognized code wins; unknown
 * codes, an empty `errorCodes` and a thrown request (no `result`) all get the
 * general message. Returns null when the theme's global `loginRequiredCallback`
 * has already handled the failure. `response.errors` is never shown: it holds
 * technical, untranslated backend texts.
 */
export function getCartErrorMessage(
  result: IkasCartOperationResult | undefined,
  texts: CartErrorTexts,
  limits?: Partial<CartQuantityLimits>,
): string | null {
  const textOf = (key: keyof CartErrorTexts) => texts[key] ?? DEFAULT_TEXTS[key];
  const generalMessage = textOf("errorMessage") || DEFAULT_TEXTS.errorMessage;

  if (result?.validationError === "INSUFFICIENT_STOCK") {
    return textOf("outOfStockErrorText") || generalMessage;
  }
  if (result?.validationError === "INVALID_PRODUCT_OPTION_VALUES") {
    return textOf("optionSetErrorMessage") || generalMessage;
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
    // A limit that is not loaded must not leave a raw placeholder on screen.
    return message && !/\{(max|min)\}/.test(message) ? message : generalMessage;
  }

  return generalMessage;
}

/** Show the message of a failed cart operation as an error toast. */
export function showCartError(
  result: IkasCartOperationResult | undefined,
  texts: CartErrorTexts,
  limits?: Partial<CartQuantityLimits>,
) {
  const message = getCartErrorMessage(result, texts, limits);
  if (message) showToast(message, "error");
}
