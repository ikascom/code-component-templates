// This file is auto-generated — do not edit manually.
import type { IkasProductList } from "@ikas/bp-storefront";
import type { AspectRatio, NumberOfColumns, ObjectFit } from "../../global-types";

export interface Props {
  productList: IkasProductList;
  title?: string;
  addToCartText?: string;
  addedToCartText?: string;
  outOfStockText?: string;
  goToProductText?: string;
  desktopColumns?: NumberOfColumns;
  aspectRatio?: AspectRatio;
  objectFit?: ObjectFit;
  hideAddToCartButton?: boolean;
  components?: any;
  /** Shown for every cart error that has no message of its own */
  errorMessage?: string;
  /** {max} is replaced with the maximum quantity per cart */
  maxQuantityErrorText?: string;
  /** {min} is replaced with the minimum quantity per cart */
  minQuantityErrorText?: string;
  cartLineLimitErrorText?: string;
  productUnavailableErrorText?: string;
  outOfStockErrorText?: string;
  optionSetErrorMessage?: string;
  loginRequiredErrorText?: string;
  accountDisabledErrorText?: string;
  /** Shown when the cart was closed meanwhile, e.g. ordered in another tab */
  cartNotOpenErrorText?: string;
  invalidEmailErrorText?: string;
}
