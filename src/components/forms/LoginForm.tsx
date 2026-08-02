"use client";

// Port of views/login.html + the LoginForm controller (account.js): submit →
// POST user/login; success → welcome toast + navigate ?go or /profile/;
// failure → API message rendered in the .status area.

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/actions/auth";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { toast } from "@/lib/toast/toast";
import { useAccount } from "@/components/shell/AccountProvider";
import { FacebookButton, FormStatus, Validation } from "./FormBits";
import Link from "next/link";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const account = useAccount();

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState<"login" | "password" | null>(null);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const invalid = loginValue.length === 0 || password.length === 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void login(loginValue, password).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      toast.message(trs("FR_LOGIN_MESSAGE", result.data ?? {}));
      account.refreshSelf();
      router.push(searchParams.get("go") ?? "/profile/");
      router.refresh();
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="login" onSubmit={submit} noValidate>
            <h1>
              <i className="icon-https"></i>
              <T k="FR_LOGIN" filter="uppercase" />
            </h1>
            <FormStatus html={status} />
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="login">
                      <T k="FR_LOGIN_DOTS" />
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="login"
                      name="login"
                      value={loginValue}
                      onChange={(e) => setLoginValue(e.target.value)}
                      onFocus={() => setFocused("login")}
                      onBlur={() => setFocused(null)}
                      autoComplete="on"
                    />
                    <Validation show={loginValue.length === 0 && focused === "login"}>
                      <T k="FR_LOGIN_MUST_BE_FILLED" />
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password">{trs("FR_PASSWORD")}:</label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={password.length === 0 && focused === "password"}>
                      <T k="FR_PASSWORD_MUST_BE_FILLED" />
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="social-login">
              <FacebookButton />
              <span style={{ paddingRight: 4 }}>
                <T k="FR_OR_LOGIN_SOCIAL_DOTS" />
              </span>
            </div>
            <div className="hint bottom">
              <T k="FR_DONT_HAVE_ACCOUNT" />{" "}
              <Link href="/signup">
                <T k="FR_CREATE_IT" />
              </Link>
              <br />
              <T k="FR_FORGOT_PASSWORD" />{" "}
              <Link href="/recover">
                <T k="FR_RECOVER_IT" />
              </Link>
            </div>
            <input className="right" disabled={invalid} type="submit" value={trs("FR_ENTER")} />
          </form>
        </div>
      </div>
    </div>
  );
}
