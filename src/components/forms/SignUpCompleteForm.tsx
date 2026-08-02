"use client";

// Port of views/forms/signUpComplete.html: login (3-32 chars, [a-z0-9_-],
// unique via api/check/login), optional name (≤32), country select (from
// getCollection), password + confirmation. Submit → POST signUpComplete.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUpComplete } from "@/lib/actions/auth";
import { checkField } from "@/lib/actions/checks";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { FormStatus, Validation } from "./FormBits";

const LOGIN_CHARS = /^[0-9a-z_-]+$/;

type CountryRow = Record<string, unknown>;

export function SignUpCompleteForm({
  code,
  countries,
}: {
  code: string;
  countries: CountryRow[];
}) {
  const router = useRouter();
  const [loginValue, setLoginValue] = useState("");
  const [name, setName] = useState("");
  const [countryId, setCountryId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [unique, setUnique] = useState(true);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loginLengthOk = loginValue.length >= 3 && loginValue.length <= 32;
  const loginCharsOk = LOGIN_CHARS.test(loginValue);
  const loginOk = loginLengthOk && loginCharsOk && unique;
  const nameOk = name.length <= 32;
  const passwordOk = password.length >= 6 && password.length <= 32;
  const matchOk = confirmation === password && confirmation.length > 0;
  const invalid = !loginOk || !nameOk || !passwordOk || !matchOk;

  const onLoginChange = (value: string) => {
    setLoginValue(value);
    setDirty((d) => ({ ...d, login: true }));
    if (value.length >= 3 && LOGIN_CHARS.test(value)) {
      void checkField("login", value).then(setUnique);
    } else {
      setUnique(true);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void signUpComplete({
      code,
      login: loginValue,
      password,
      name: name || undefined,
      country_id: countryId || undefined,
    }).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      router.push("/static/registrationCompleted");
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
              <T k="FR_SIGN_UP_COMPLETE_WELCOME" />
            </div>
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
                      onChange={(e) => onLoginChange(e.target.value)}
                      onFocus={() => setFocused("login")}
                      onBlur={() => setFocused(null)}
                      autoComplete="off"
                    />
                    <Validation show={focused === "login" && !!dirty.login}>
                      {loginValue.length === 0 ? (
                        <div>
                          <T k="FR_LOGIN_MUST_BE_FILLED" />
                        </div>
                      ) : null}
                      {loginValue.length > 0 && !loginLengthOk ? (
                        <div>
                          <T k="VALIDATOR_LOGIN_LENGTH" args={[3, 32]} />
                        </div>
                      ) : null}
                      {loginValue.length > 0 && !loginCharsOk ? (
                        <div>
                          <T k="VALIDATOR_LOGIN_CHARS" />
                        </div>
                      ) : null}
                      {loginOk === false && loginLengthOk && loginCharsOk && !unique ? (
                        <div>
                          <T k="VALIDATOR_LOGIN_UNAVAILABLE" />
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="name">
                      <T k="FR_YOUR_NAME_DOTS" />
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setDirty((d) => ({ ...d, name: true }));
                      }}
                      onFocus={() => setFocused("name")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "name" && !!dirty.name && !nameOk}>
                      <T k="VALIDATOR_USER_NAME_LENGTH" args={[32]} />
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="country_id">
                      <T k="FR_COUNTRY_DOTS" />
                    </label>
                  </td>
                  <td>
                    <select
                      name="country_id"
                      id="country_id"
                      value={countryId}
                      onChange={(e) => setCountryId(e.target.value)}
                    >
                      <option value=""></option>
                      {countries.map((c) => (
                        <option key={String(c.country_id)} value={String(c.country_id)}>
                          {String(c.country_name ?? "")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password1">
                      <T k="FR_PASSWORD_DOTS" />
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
                    <Validation show={focused === "p1" && !!dirty.p1}>
                      {password.length === 0 ? (
                        <div>
                          <T k="FR_PASSWORD_MUST_BE_FILLED" />
                        </div>
                      ) : !passwordOk ? (
                        <div>
                          <T k="VALIDATOR_PASSWORD_LENGTH" args={[6, 32]} />
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password2">
                      <T k="FR_PASSWORD_AGAIN_DOTS" />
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
                    <Validation show={focused === "p2" && !!dirty.p2 && !matchOk}>
                      <T k="FR_PASSWORD_MISMATCH" />
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <input
              className="right"
              disabled={invalid}
              type="submit"
              value={trs("FR_SIGN_UP")}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
