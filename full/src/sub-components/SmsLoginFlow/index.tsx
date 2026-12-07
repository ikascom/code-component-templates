/**
 * Phone (SMS) login and register, shared by the Login and Register sections.
 *
 * Both pages drive the SAME SDK form (`getSmsLoginForm`), whose `step` walks
 * "Enter Phone Number" → "Verify Code" → "Complete Profile". The phone number,
 * not the page, decides the ending: a known number signs in right after the
 * code, an unknown one goes to the profile step and registers.
 *
 * - `submitSmsLoginForm` returns `true` also when it only moved to the next
 *   step, so navigate only when `isSuccess` is `true`.
 * - In the profile step, an email that already has an account sets
 *   `isEmailRegistered` WITHOUT `isFailure`: the link block below lets the
 *   customer enter that account's password and link the verified phone to it.
 * - Error texts come from the SDK (`responseMessage`, field `message`); the
 *   texts passed in here are UI texts only.
 */
import type { IkasNavigationLink } from "@ikas/bp-storefront";
import {
  customerStore,
  getSmsLoginForm,
  initSmsLoginForm,
  resendSmsLoginFormCode,
  Router,
  setSmsLoginFormCode,
  setSmsLoginFormEmail,
  setSmsLoginFormFirstName,
  setSmsLoginFormIsMarketingAccepted,
  setSmsLoginFormIsMembershipAgreementAccepted,
  setSmsLoginFormLastName,
  setSmsLoginFormPassword,
  setSmsLoginFormPhone,
  submitSmsLoginForm,
  submitSmsLoginFormLink,
} from "@ikas/bp-storefront";
import { observer } from "@ikas/component-utils";
import { useState } from "preact/hooks";

import Button from "../Button";
import Checkbox from "../Checkbox";
import FormItem from "../FormItem";
import Input from "../Input";

export interface SmsLoginFlowProps {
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
  firstNameLabel?: string;
  firstNamePlaceholder?: string;
  lastNameLabel?: string;
  lastNamePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  marketingConsentText?: string;
  marketingConsentLink?: IkasNavigationLink | null;
  agreementConsentText?: string;
  agreementConsentLink?: IkasNavigationLink | null;
  /** `{email}` is replaced with the email the customer typed. */
  linkInfoText?: string;
  passwordLabel?: string;
  linkPasswordPlaceholder?: string;
  linkButtonText?: string;
  linkingButtonText?: string;
  linkAltText?: string;
  forgotPasswordText?: string;
  /** Shown on the phone step when the page also offers the email form ("both" login mode). */
  onBack?: () => void;
}

const SmsLoginFlow = observer(function SmsLoginFlow({
  phoneLabel = "Phone Number",
  phonePlaceholder = "+90 5XX XXX XX XX",
  smsInfoText = "We will send a verification code to this number. Enter it with its country code.",
  sendCodeButtonText = "Send Code",
  sendingCodeButtonText = "Sending...",
  otpTitle = "Enter the Code",
  otpSentText = "We sent a verification code to",
  otpCodeLabel = "Verification Code",
  otpSubmitButtonText = "Verify",
  otpSubmittingButtonText = "Verifying...",
  otpResendPromptText = "Didn't get the code?",
  otpResendLinkText = "Resend",
  otpBackText = "Back",
  profileTitle = "Complete Your Profile",
  profileButtonText = "Continue",
  profileSubmittingButtonText = "Saving...",
  firstNameLabel = "First Name",
  firstNamePlaceholder,
  lastNameLabel = "Last Name",
  lastNamePlaceholder,
  emailLabel = "Email",
  emailPlaceholder,
  marketingConsentText = "I want to receive emails about campaigns and promotions",
  marketingConsentLink,
  agreementConsentText = "I accept the membership agreement",
  agreementConsentLink,
  linkInfoText = "{email} already has an account. If it is yours, enter its password to link this phone number to it.",
  passwordLabel = "Password",
  linkPasswordPlaceholder = "Enter your password",
  linkButtonText = "Link My Account",
  linkingButtonText = "Linking...",
  linkAltText = "Not your account? Change the email below to sign up.",
  forgotPasswordText = "Forgot my password",
  onBack,
}: SmsLoginFlowProps) {
  const smsForm = getSmsLoginForm(customerStore);
  // The link, the register and the resend share the SDK's one `isSubmitting` flag;
  // these say which one is in flight, so only that button shows its busy text.
  const [isLinking, setIsLinking] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    await submitSmsLoginForm(smsForm);
    if (smsForm.isSuccess) Router.navigateToPage("ACCOUNT");
  };

  const handleLink = async () => {
    if (smsForm.isSubmitting) return;
    setIsLinking(true);
    try {
      await submitSmsLoginFormLink(smsForm);
    } finally {
      setIsLinking(false);
    }
    if (smsForm.isSuccess) Router.navigateToPage("ACCOUNT");
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendSmsLoginFormCode(smsForm);
    } finally {
      setIsResending(false);
    }
  };

  const failure = smsForm.isFailure && smsForm.responseMessage && (
    <div className="sms-flow__error text-sm-regular">
      {smsForm.responseMessage}
    </div>
  );

  if (smsForm.step === "Verify Code") {
    const canResend = (smsForm.time ?? 0) <= 0;
    return (
      <form className="sms-flow" onSubmit={handleSubmit}>
        <button
          type="button"
          className="sms-flow__text-btn text-sm-medium"
          onClick={() => initSmsLoginForm(smsForm)}
        >
          ← {otpBackText}
        </button>
        <div className="sms-flow__header">
          <h2 className="sms-flow__title text-lg-medium">{otpTitle}</h2>
          <p className="sms-flow__subtitle text-sm-regular">
            {otpSentText} {smsForm.phone?.value}
          </p>
        </div>
        {failure}
        <FormItem
          label={otpCodeLabel}
          htmlFor="sms-code"
          status={smsForm.code?.hasError ? "error" : "default"}
          helper={smsForm.code?.hasError ? smsForm.code.message : undefined}
        >
          <Input
            id="sms-code"
            name="one-time-code"
            autoComplete="one-time-code"
            inputMode="numeric"
            value={smsForm.code?.value ?? ""}
            onInput={(e: Event) =>
              setSmsLoginFormCode(smsForm, (e.target as HTMLInputElement).value)
            }
          />
        </FormItem>
        <Button
          variant="primary"
          size="s"
          className="sms-flow__submit-btn"
          loading={smsForm.isSubmitting && !isResending}
          disabled={isResending}
        >
          {smsForm.isSubmitting && !isResending
            ? otpSubmittingButtonText
            : otpSubmitButtonText}
        </Button>
        <p className="sms-flow__resend text-sm-regular">
          {otpResendPromptText}{" "}
          <button
            type="button"
            className="sms-flow__text-btn text-sm-medium"
            // Busy also covers a resend already on its way: a double click would send two SMS.
            disabled={!canResend || !!smsForm.isSubmitting}
            onClick={handleResend}
          >
            {otpResendLinkText}
            {!canResend && ` (${smsForm.formattedTime})`}
          </button>
        </p>
      </form>
    );
  }

  if (smsForm.step === "Complete Profile") {
    const isLinkOpen = !!smsForm.isEmailRegistered;
    const isRegistering = !!smsForm.isSubmitting && !isLinking;

    return (
      // The SDK validator owns the email rule; native checks would block submit before its error shows.
      <form className="sms-flow" noValidate onSubmit={handleSubmit}>
        <div className="sms-flow__header">
          <h2 className="sms-flow__title text-lg-medium">{profileTitle}</h2>
        </div>
        {failure}
        {isLinkOpen && (
          <div className="sms-flow__link">
            <p className="sms-flow__link-info text-sm-regular">
              {linkInfoText.split("{email}").join(smsForm.email?.value ?? "")}
            </p>
            <FormItem
              label={passwordLabel}
              htmlFor="sms-link-password"
              status={smsForm.password?.hasError ? "error" : "default"}
              helper={
                smsForm.password?.hasError
                  ? smsForm.password.message
                  : undefined
              }
            >
              <Input
                id="sms-link-password"
                password
                name="current-password"
                autoComplete="current-password"
                placeholder={linkPasswordPlaceholder}
                value={smsForm.password?.value ?? ""}
                onInput={(e: Event) =>
                  setSmsLoginFormPassword(
                    smsForm,
                    (e.target as HTMLInputElement).value,
                  )
                }
                // Inside the profile form Enter would submit the registration; here it means "link".
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  handleLink();
                }}
              />
            </FormItem>
            <button
              type="button"
              className="sms-flow__text-btn sms-flow__forgot text-sm-regular"
              onClick={() => Router.navigateToPage("FORGOT_PASSWORD")}
            >
              {forgotPasswordText}
            </button>
            <Button
              type="button"
              variant="primary"
              size="s"
              className="sms-flow__submit-btn"
              loading={isLinking}
              disabled={!!smsForm.isSubmitting}
              onClick={handleLink}
            >
              {isLinking ? linkingButtonText : linkButtonText}
            </Button>
            <p className="sms-flow__link-alt text-sm-regular">{linkAltText}</p>
          </div>
        )}
        <FormItem
          label={firstNameLabel}
          htmlFor="sms-first-name"
          status={smsForm.firstName?.hasError ? "error" : "default"}
          helper={
            smsForm.firstName?.hasError ? smsForm.firstName.message : undefined
          }
        >
          <Input
            id="sms-first-name"
            name="given-name"
            autoComplete="given-name"
            placeholder={firstNamePlaceholder || firstNameLabel}
            value={smsForm.firstName?.value ?? ""}
            onInput={(e: Event) =>
              setSmsLoginFormFirstName(
                smsForm,
                (e.target as HTMLInputElement).value,
              )
            }
          />
        </FormItem>
        <FormItem
          label={lastNameLabel}
          htmlFor="sms-last-name"
          status={smsForm.lastName?.hasError ? "error" : "default"}
          helper={
            smsForm.lastName?.hasError ? smsForm.lastName.message : undefined
          }
        >
          <Input
            id="sms-last-name"
            name="family-name"
            autoComplete="family-name"
            placeholder={lastNamePlaceholder || lastNameLabel}
            value={smsForm.lastName?.value ?? ""}
            onInput={(e: Event) =>
              setSmsLoginFormLastName(
                smsForm,
                (e.target as HTMLInputElement).value,
              )
            }
          />
        </FormItem>
        <FormItem
          label={emailLabel}
          htmlFor="sms-email"
          status={smsForm.email?.hasError ? "error" : "default"}
          helper={smsForm.email?.hasError ? smsForm.email.message : undefined}
        >
          <Input
            id="sms-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder={emailPlaceholder || emailLabel}
            value={smsForm.email?.value ?? ""}
            // A different email closes the link block; a registered one opens it again on submit.
            onInput={(e: Event) =>
              setSmsLoginFormEmail(
                smsForm,
                (e.target as HTMLInputElement).value,
              )
            }
          />
        </FormItem>
        <div className="sms-flow__consents">
          <Consent
            checked={smsForm.isMarketingAccepted?.value ?? false}
            onChange={(checked) =>
              setSmsLoginFormIsMarketingAccepted(smsForm, checked)
            }
            text={marketingConsentText}
            link={marketingConsentLink}
            error={
              smsForm.isMarketingAccepted?.hasError
                ? smsForm.isMarketingAccepted.message
                : undefined
            }
          />
          {/* The SDK requires the agreement: leaving it out deadlocks the step on an unseen error. */}
          <Consent
            checked={smsForm.isMembershipAgreementAccepted?.value ?? false}
            onChange={(checked) =>
              setSmsLoginFormIsMembershipAgreementAccepted(smsForm, checked)
            }
            text={agreementConsentText}
            link={agreementConsentLink}
            error={
              smsForm.isMembershipAgreementAccepted?.hasError
                ? smsForm.isMembershipAgreementAccepted.message
                : undefined
            }
          />
        </div>
        <Button
          // Linking is the first option while the block is open; registering the second.
          variant={isLinkOpen ? "secondary" : "primary"}
          size="s"
          className="sms-flow__submit-btn"
          loading={isRegistering}
          // A registered email would only be refused again; changing the email closes the block.
          disabled={isLinkOpen || isLinking}
        >
          {isRegistering ? profileSubmittingButtonText : profileButtonText}
        </Button>
      </form>
    );
  }

  return (
    <form className="sms-flow" onSubmit={handleSubmit}>
      {onBack && (
        <button
          type="button"
          className="sms-flow__text-btn text-sm-medium"
          onClick={onBack}
        >
          ← {otpBackText}
        </button>
      )}
      {failure}
      <FormItem
        label={phoneLabel}
        htmlFor="sms-phone"
        status={smsForm.phone?.hasError ? "error" : "default"}
        helper={smsForm.phone?.hasError ? smsForm.phone.message : smsInfoText}
      >
        <Input
          id="sms-phone"
          type="tel"
          name="tel"
          autoComplete="tel"
          placeholder={phonePlaceholder}
          value={smsForm.phone?.value ?? ""}
          // The SDK expects the number with its country code and no spaces, e.g. "+905551234567".
          onInput={(e: Event) =>
            setSmsLoginFormPhone(
              smsForm,
              (e.target as HTMLInputElement).value.replace(/[^\d+]/g, ""),
            )
          }
        />
      </FormItem>
      <Button
        variant="primary"
        size="s"
        className="sms-flow__submit-btn"
        loading={smsForm.isSubmitting}
      >
        {smsForm.isSubmitting ? sendingCodeButtonText : sendCodeButtonText}
      </Button>
    </form>
  );
});

function Consent({
  checked,
  onChange,
  text,
  link,
  error,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  text: string;
  link?: IkasNavigationLink | null;
  error?: string;
}) {
  return (
    <div className="sms-flow__consent">
      <div className="sms-flow__consent-row">
        <Checkbox
          checked={checked}
          onChange={onChange}
          status={error ? "error" : "default"}
        />
        {link?.href ? (
          <a
            className="sms-flow__consent-label text-sm-regular"
            href={link.href}
            target={link.openInNewTab ? "_blank" : undefined}
            rel={link.openInNewTab ? "noopener noreferrer" : undefined}
            dangerouslySetInnerHTML={{ __html: text }}
          />
        ) : (
          <span
            className="sms-flow__consent-label text-sm-regular"
            dangerouslySetInnerHTML={{ __html: text }}
          />
        )}
      </div>
      {error && (
        <span className="sms-flow__consent-error text-xs-regular">{error}</span>
      )}
    </div>
  );
}

export default SmsLoginFlow;
