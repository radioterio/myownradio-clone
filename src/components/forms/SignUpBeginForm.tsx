"use client";

// Port of views/forms/signUpBegin.html: email + uniqueness check
// (api/check/email via the ensure-unique validator), then POST signUpBegin and
// navigate to the confirmation page.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUpBegin } from "@/lib/actions/auth";
import { checkField } from "@/lib/actions/checks";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { FacebookButton, FormStatus, Validation } from "./FormBits";

const EMAIL_PATTERN = /^[\w\S]+@[\w\S]+\.[\w]{2,4}$/;

export function SignUpBeginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [unique, setUnique] = useState(true);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const patternOk = EMAIL_PATTERN.test(email);
  const invalid = email.length === 0 || !patternOk || !unique;

  const onChange = (value: string) => {
    setEmail(value);
    setDirty(true);
    if (EMAIL_PATTERN.test(value)) {
      // ensure-unique: async check, last response wins (legacy has no cancellation)
      void checkField("email", value).then(setUnique);
    } else {
      setUnique(true);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void signUpBegin(email).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      router.push("/static/registrationLetterSent");
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="signup_form" onSubmit={submit} noValidate>
            <h1>
              <i className="icon-https"></i>
              <T k="FR_SIGN_UP" filter="uppercase" />
            </h1>
            <div className="hint top">
              <T k="FR_SIGN_UP_WELCOME" />
            </div>
            <FormStatus html={status} />
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="email">
                      <T k="FR_EMAIL_DOTS" />
                    </label>
                  </td>
                  <td>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      value={email}
                      onChange={(e) => onChange(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      autoComplete="off"
                      autoFocus
                    />
                    <Validation show={focused && dirty}>
                      {email.length === 0 ? (
                        <div>
                          <T k="VALIDATOR_EMAIL_EMPTY" />
                        </div>
                      ) : null}
                      {email.length > 0 && !patternOk ? (
                        <div>
                          <T k="VALIDATOR_EMAIL_FORMAT" />
                        </div>
                      ) : null}
                      {patternOk && !unique ? (
                        <div>
                          <T k="VALIDATOR_EMAIL_UNAVAILABLE" />
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="social-login">
              <FacebookButton />
              <span style={{ paddingRight: 4 }}>
                <T k="FR_OR_SIGN_UP_SOCIAL_DOTS" />
              </span>
            </div>
            <div className="hint bottom">
              <T k="FR_ALREADY_REGISTERED" />{" "}
              <Link href="/login/">
                <T k="FR_LOGIN" />
              </Link>
            </div>
            <input
              disabled={invalid}
              type="submit"
              value={trs("FR_SEND_LETTER")}
              style={{ float: "right" }}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
