"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { placeOrderAction } from "@/app/actions/orders";
import { useCart } from "./CartProvider";

export function CheckoutButton({ cartPath = "/cart" }: { cartPath?: "/cart" | "/emerald/bag" }) {
  const { lines, clear } = useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function checkout() {
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/session");
      if (!response.ok) throw new Error("Session request failed");
      const session = await response.json();
      if (!session.user) {
        router.push(`/login?next=${encodeURIComponent(cartPath)}`);
        return;
      }
      const result = await placeOrderAction(lines.map((line) => ({ slug: line.slug, qty: line.qty })));
      if (result.error) {
        setError(result.error);
        return;
      }
      clear();
      router.push("/dashboard/orders");
      router.refresh();
    } catch {
      setError("Checkout is temporarily unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={checkout}
        disabled={pending}
        className="flex w-full items-center justify-center rounded-full bg-[#111] px-4 py-3 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50"
      >
        {pending ? "Placing order…" : "Place order"}
      </button>
      {error ? (
        <p className="mt-3 text-center text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : (
        <p className="mt-3 text-center text-xs text-neutral-500">
          Orders are saved to your company account. Sign in first if you have not.
        </p>
      )}
    </div>
  );
}
