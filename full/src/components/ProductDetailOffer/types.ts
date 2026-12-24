// This file is auto-generated — do not edit manually.
import type { IkasProduct, MarginTopStyleType, MarginBottomStyleType } from "@ikas/bp-storefront";
import type { AspectRatio, ObjectFit } from "../../global-types";

export interface Props {
  product?: IkasProduct | null;
  preselectOffers?: boolean;
  addToCartTogetherText?: string;
  addingToCartText?: string;
  offerInfoText?: string;
  totalText?: string;
  advantageousTotalText?: string;
  outOfStockText?: string;
  imageAspectRatio?: AspectRatio;
  imageObjectFit?: ObjectFit;
  addedToCartBannerText?: string;
  compactView?: boolean;
  mobileMarginTop?: MarginTopStyleType;
  mobileMarginBottom?: MarginBottomStyleType;
  desktopMarginTop?: MarginTopStyleType;
  desktopMarginBottom?: MarginBottomStyleType;
  errorMessage?: string;
  optionSetErrorMessage?: string;
  /** {max} is replaced with the maximum quantity per cart */
  maxQuantityErrorText?: string;
  /** {min} is replaced with the minimum quantity per cart */
  minQuantityErrorText?: string;
  cartLineLimitErrorText?: string;
  productUnavailableErrorText?: string;
  outOfStockErrorText?: string;
  loginRequiredErrorText?: string;
  accountDisabledErrorText?: string;
  /** Shown when the cart was closed meanwhile, e.g. ordered in another tab */
  cartNotOpenErrorText?: string;
  invalidEmailErrorText?: string;
}
