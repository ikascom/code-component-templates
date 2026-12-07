// This file is auto-generated — do not edit manually.
import type { IkasNavigationLink } from "@ikas/bp-storefront";
import type { LoginMode } from "../../global-types";

export interface Props {
  title?: string;
  subtitle?: string;
  firstNameLabel?: string;
  firstNamePlaceholder?: string;
  lastNameLabel?: string;
  lastNamePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  submitButtonText?: string;
  submittingButtonText?: string;
  loginLinkText?: string;
  marketingConsentText?: string;
  marketingConsentLink?: IkasNavigationLink | null;
  agreementConsentText?: string;
  agreementConsentLink?: IkasNavigationLink | null;
  showGoogleLogin?: boolean;
  googleButtonText?: string;
  showFacebookLogin?: boolean;
  facebookButtonText?: string;
  dividerText?: string;
  /** Email: email form only. Phone: SMS code flow only. Email and Phone: email form with a phone option */
  loginMode?: LoginMode;
  /** Shown under the email form when the login method is Email and Phone */
  phoneAltButtonText?: string;
  phoneLabel?: string;
  phonePlaceholder?: string;
  smsInfoText?: string;
  sendCodeButtonText?: string;
  sendingCodeButtonText?: string;
  otpTitle?: string;
  otpSentText?: string;
  otpCodeLabel?: string;
  otpSubmitButtonText?: string;
  otpSubmittingButtonText?: string;
  otpResendPromptText?: string;
  otpResendLinkText?: string;
  otpBackText?: string;
  profileTitle?: string;
  profileButtonText?: string;
  profileSubmittingButtonText?: string;
  /** {email} is replaced with the email the customer typed */
  linkInfoText?: string;
  linkPasswordPlaceholder?: string;
  linkButtonText?: string;
  linkingButtonText?: string;
  linkAltText?: string;
  forgotPasswordText?: string;
}
