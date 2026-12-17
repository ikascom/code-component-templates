// This file is auto-generated — do not edit manually.
import type { IkasImage, HeightStyleType, IkasNavigationLinkList, IkasProductList } from "@ikas/bp-storefront";
import type { AspectRatio, ObjectFit } from "../../global-types";

export interface Props {
  logo?: IkasImage | null;
  logoSizeDesktop?: HeightStyleType;
  logoSizeMobile?: HeightStyleType;
  navigationLinks?: IkasNavigationLinkList;
  navigationLinkColor?: string;
  coloredLinks?: IkasNavigationLinkList;
  coloredLinkColor?: string;
  cartTitle?: string;
  emptyCartText?: string;
  checkoutButtonText?: string;
  totalText?: string;
  freeShippingText?: string;
  emptyCartButtonText?: string;
  registerButtonText?: string;
  loginButtonText?: string;
  logoutButtonText?: string;
  searchProductList?: IkasProductList;
  hideAddToCartButton?: boolean;
  searchPlaceholder?: string;
  searchingText?: string;
  noResultsText?: string;
  resultCountText?: string;
  addToCartText?: string;
  addedToCartText?: string;
  outOfStockText?: string;
  goToProductText?: string;
  viewAllText?: string;
  components?: any;
  imageAspectRatio?: AspectRatio;
  imageObjectFit?: ObjectFit;
  viewCartButtonText?: string;
  /** When enabled, the navbar stays fixed at the top of the page and remains visible while scrolling */
  stickyEnabled?: boolean;
  backgroundColor?: string;
  borderColor?: string;
  searchEmptyStateText?: string;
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
