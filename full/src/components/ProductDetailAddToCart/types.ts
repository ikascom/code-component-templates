// This file is auto-generated — do not edit manually.
import type { IkasProduct, MarginTopStyleType, MarginBottomStyleType } from "@ikas/bp-storefront";

export interface Props {
  product?: IkasProduct | null;
  addToCartButtonText?: string;
  addingToCartText?: string;
  outOfStockText?: string;
  mobileMarginTop?: MarginTopStyleType;
  mobileMarginBottom?: MarginBottomStyleType;
  desktopMarginTop?: MarginTopStyleType;
  desktopMarginBottom?: MarginBottomStyleType;
  hideQuantityInput?: boolean;
  errorMessage?: string;
  optionSetErrorMessage?: string;
  updateCartButtonText?: string;
  updatingCartText?: string;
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
