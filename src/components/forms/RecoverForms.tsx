"use client";

// Ports of views/forms/recoverPassword1.html (login + must-exist check) and
// recoverPassword2.html (new password + confirmation).

import { useRouter } from "next/navigation";
import { useState } from "react";
import { passwordResetBegin, passwordResetComplete } from "@/lib/actions/auth";
import { checkField } from "@/lib/actions/checks";
import { FormStatus, Validation } from "./FormBits";

export function RecoverBeginForm() {
  const router = useRouter();
  const [loginValue, setLoginValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [exists, setExists] = useState(false);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const invalid = loginValue.length === 0 || !exists;

  const onChange = (value: string) => {
    setLoginValue(value);
    setDirty(true);
    if (value.length > 0) {
      void checkField("loginExists", value).then(setExists);
    } else {
      setExists(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void passwordResetBegin(loginValue).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      router.push("/static/resetLetterSent");
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="recovery" onSubmit={submit} noValidate>
            <h1>
              <i className="icon-https"></i>{" "}
              <span className="translate">PASSWORD RECOVERY</span>
            </h1>
            <div className="hint top">
              Tell us your login or email address, and we’ll send you instructions to reset your password.
            </div>
            <FormStatus html={status} />
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="login">
                      Login:
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="login"
                      name="login"
                      value={loginValue}
                      onChange={(e) => onChange(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      autoComplete="off"
                    />
                    <Validation show={focused && dirty}>
                      {loginValue.length === 0 ? (
                        <div>
                          Login must be filled
                        </div>
                      ) : !exists ? (
                        <div>
                          User with login &quot;{loginValue}&quot; does not exist
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <input className="right" disabled={invalid} type="submit" value="Send" />
          </form>
        </div>
      </div>
    </div>
  );
}

export function RecoverCompleteForm({ code }: { code: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [focused, setFocused] = useState<"p1" | "p2" | null>(null);
  const [dirty, setDirty] = useState<{ p1: boolean; p2: boolean }>({ p1: false, p2: false });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const lengthOk = password.length >= 6 && password.length <= 32;
  const matchOk = confirmation === password && confirmation.length > 0;
  const invalid = !lengthOk || !matchOk;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void passwordResetComplete(code, password).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      router.push("/static/resetPasswordCompleted");
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="recovery" onSubmit={submit}>
            <h1>
              <i className="icon-https"></i>{" "}
              CHANGE PASSWORD
            </h1>
            <div className="hint top">
              If you forget your existing password here you can change it to another one. Please enter new password for your account.
            </div>
            <FormStatus html={status} />
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="password1">
                      Password:
                    </label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password1"
                      id="password1"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setDirty((d) => ({ ...d, p1: true }));
                      }}
                      onFocus={() => setFocused("p1")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "p1" && dirty.p1}>
                      {password.length === 0 ? (
                        <div>
                          Password must be filled
                        </div>
                      ) : !lengthOk ? (
                        <div>
                          Password length must be between 6 and 32 chars
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password2">
                      Password again:
                    </label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password2"
                      id="password2"
                      value={confirmation}
                      onChange={(e) => {
                        setConfirmation(e.target.value);
                        setDirty((d) => ({ ...d, p2: true }));
                      }}
                      onFocus={() => setFocused("p2")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "p2" && dirty.p2}>
                      {!matchOk ? (
                        <div>
                          Entered password must match previous
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <input
              className="right"
              disabled={invalid}
              type="submit"
              value={"Change Password"}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
