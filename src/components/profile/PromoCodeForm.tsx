"use client";

// The PROMO CODE form on the plan page (ChangePlanController): submit →
// self/promoCode; success shows a toast with the new plan name and navigates to
// /profile/; failure renders the API message in the status area.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitPromoCode } from "@/lib/actions/profile";
import { htmlEscape } from "@/lib/text";
import { toast } from "@/lib/toast/toast";
import { useAccount } from "@/components/shell/AccountProvider";
import { FormStatus, Validation } from "@/components/forms/FormBits";

export function PromoCodeForm() {
  const router = useRouter();
  const account = useAccount();
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const invalid = code.length === 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    void submitPromoCode(code).then((result) => {
      if (!result.ok) {
        setError(result.message);
        return;
      }
      toast.message(
        `You have successfully upgraded your current account to <b>${htmlEscape(result.data ?? "")}</b>`,
      );
      account.refreshSelf();
      router.push("/profile/");
    });
  };

  return (
    <form className="float" name="plan_form" onSubmit={submit} noValidate>
      <h1 className="form-title" style={{ marginBottom: 8 }}>
        PROMO CODE
      </h1>
      <FormStatus html={error} />
      <table className="form-table">
        <tbody>
          <tr>
            <td>
              <label htmlFor="code">
                Enter promo code:
              </label>
            </td>
            <td>
              <input
                type="text"
                name="code"
                id="code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setDirty(true);
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                autoComplete="off"
              />
              {focused && dirty ? (
                <Validation show={invalid}>
                  Promo code must be filled
                </Validation>
              ) : null}
            </td>
          </tr>
        </tbody>
      </table>
      <input disabled={invalid} type="submit" value={"Submit"} style={{ float: "right" }} />
    </form>
  );
}
