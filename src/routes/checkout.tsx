import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/PageHero";
import { useCart, shippingFor } from "@/lib/cart";
import { formatINR } from "@/lib/products";
import { addOrder, getStoredCoupons } from "@/lib/crm";
import { Summary } from "./cart";
import HERO_IMG from "@/assets/editorial/khakhra-platter.jpg";

const RAZORPAY_QR_CROPPED_SRC = "/razorpay-qr-cropped.png";
const RAZORPAY_QR_FULL_SRC = "/razorpay%20qrcode.jpg";
const CREATE_ORDER_ENDPOINT = "/api/create-order.php";
const VERIFY_PAYMENT_ENDPOINT = "/api/verify-payment.php";
const VERIFY_PAYMENT_LINK_ENDPOINT = "/api/verify-payment-link.php";
const SUBMIT_ORDER_ENDPOINT = "/api/submit-order.php";
const VALIDATE_COUPON_ENDPOINT = "/api/validate-coupon.php";
const PENDING_RZP_ORDER_KEY = "saihira_pending_rzp_order";
const RAZORPAY_CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
type CheckoutPaymentMethod = "razorpay-online" | "upi-qr" | "cod";

interface CreateOrderResponse {
  orderId?: string;
  razorpayOrderId?: string;
  keyId?: string;
  amount?: number;
  amountINR?: number;
  currency?: string;
  contact?: string;
  description?: string;
  error?: string;
}

interface VerifyPaymentResponse {
  verified?: boolean;
  reason?: string;
  error?: string;
  order?: { id?: string; total?: number };
  emailSent?: boolean;
}

interface VerifyPaymentLinkResponse {
  verified?: boolean;
  reason?: string;
  error?: string;
  order?: { id?: string; total?: number };
  emailSent?: boolean;
}

interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailurePayload {
  error?: { description?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailurePayload) => void) => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let razorpayScriptPromise: Promise<void> | null = null;

function loadRazorpayCheckoutScript(): Promise<void> {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve();
  }
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_SCRIPT}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          razorpayScriptPromise = null;
          reject(new Error("Could not load Razorpay Checkout. Check your internet connection."));
        },
        { once: true },
      );
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Could not load Razorpay Checkout. Check your internet connection."));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      "Online Razorpay redirect requires PHP hosting (Hostinger). It cannot run inside the static local preview — please use Razorpay UPI QR or Cash on Delivery here.",
    );
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string; reason?: string };
  if (!response.ok) {
    throw new Error(data.error || data.reason || "Payment gateway request failed.");
  }
  return data;
}

interface PendingRazorpayOrder {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  items: string;
  total: number;
}

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | SAIHIRA · SHM Asal" },
      { name: "description", content: "Enter your delivery details to place your SAIHIRA order." },
      { property: "og:title", content: "Checkout | SAIHIRA" },
      {
        property: "og:description",
        content: "Place your order for handmade Khakhras and Bhakhris.",
      },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const [orderId, setOrderId] = useState<string | null>(null);
  const [placedPaymentMethod, setPlacedPaymentMethod] =
    useState<CheckoutPaymentMethod>("razorpay-online");
  const [placedTotal, setPlacedTotal] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const discount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, subtotal) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const ship = shippingFor(discountedSubtotal);
  const total = discountedSubtotal + ship;

  useEffect(() => {
    if (appliedCoupon && lines.length === 0) {
      setAppliedCoupon(null);
    }
  }, [lines.length, appliedCoupon]);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    setCouponError(null);
    setIsApplyingCoupon(true);
    try {
      const res = await fetch(VALIDATE_COUPON_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
        }),
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) {
        const data = (await res.json()) as {
          valid?: boolean;
          code?: string;
          description?: string;
          discountAmount?: number;
          reason?: string;
        };
        if (res.ok && data.valid && data.code && typeof data.discountAmount === "number") {
          setAppliedCoupon({
            code: data.code,
            description: data.description || "",
            discountAmount: data.discountAmount,
          });
          setCouponInput(data.code);
          toast.success(`Coupon ${data.code} applied (−${formatINR(data.discountAmount)})`);
        } else {
          setAppliedCoupon(null);
          setCouponError(data.reason || "Invalid coupon code.");
        }
        return;
      }
      // Fallback for local Vite dev without PHP
      const localMatch = getStoredCoupons().find(
        (c) => c.code.toUpperCase() === code && c.isActive,
      );
      if (!localMatch) {
        setAppliedCoupon(null);
        setCouponError(`Coupon "${code}" is invalid or inactive.`);
        return;
      }
      if (subtotal < localMatch.minOrder) {
        setAppliedCoupon(null);
        setCouponError(
          `Add ${formatINR(localMatch.minOrder - subtotal)} more to use "${code}".`,
        );
        return;
      }
      const amt =
        localMatch.discountType === "percentage"
          ? Math.round((subtotal * localMatch.discountValue) / 100)
          : Math.round(localMatch.discountValue);
      setAppliedCoupon({
        code: localMatch.code.toUpperCase(),
        description: localMatch.description,
        discountAmount: Math.min(amt, subtotal),
      });
      setCouponInput(localMatch.code.toUpperCase());
      toast.success(`Coupon ${localMatch.code.toUpperCase()} applied.`);
    } catch {
      setCouponError("Could not validate coupon right now.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pin, setPin] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("razorpay-online");
  const [upiRef, setUpiRef] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentId = params.get("razorpay_payment_id");
    const paymentLinkId = params.get("razorpay_payment_link_id");
    const referenceId = params.get("razorpay_payment_link_reference_id") ?? "";
    const status = params.get("razorpay_payment_link_status");
    const signature = params.get("razorpay_signature");

    if (!paymentId || !paymentLinkId || !status || !signature) return;

    let cancelled = false;
    setIsVerifyingReturn(true);
    setPaymentError(null);

    const rawPendingForVerify = sessionStorage.getItem(PENDING_RZP_ORDER_KEY);
    const pendingForVerify = rawPendingForVerify
      ? (JSON.parse(rawPendingForVerify) as PendingRazorpayOrder)
      : null;

    postJson<VerifyPaymentLinkResponse>(VERIFY_PAYMENT_LINK_ENDPOINT, {
      paymentId,
      paymentLinkId,
      referenceId,
      status,
      signature,
      ...(pendingForVerify ? { order: pendingForVerify } : {}),
    })
      .then((res) => {
        if (cancelled) return;
        if (!res.verified) {
          const reason = res.reason || res.error || "Payment signature verification failed.";
          setPaymentError(reason);
          toast.error(reason);
          return;
        }

        const resolvedId =
          res.order?.id ||
          pendingForVerify?.id ||
          referenceId ||
          `SH${Date.now().toString().slice(-6)}`;
        const resolvedTotal = res.order?.total ?? pendingForVerify?.total ?? 0;

        addOrder({
          id: resolvedId,
          customer: pendingForVerify?.customer || "Patron Customer",
          email: pendingForVerify?.email || "customer@example.com",
          phone: pendingForVerify?.phone || "",
          address: pendingForVerify?.address || "",
          city: pendingForVerify?.city || "",
          items: pendingForVerify?.items || "Online Razorpay Order",
          total: resolvedTotal,
          status: "Confirmed",
          source: "Store Checkout",
          paymentMode: "Razorpay Online",
          paymentStatus: "Paid",
          gatewayRef: paymentId,
          note: `Razorpay Payment Link verified · Link: ${paymentLinkId}`,
        });

        sessionStorage.removeItem(PENDING_RZP_ORDER_KEY);
        window.history.replaceState({}, "", window.location.pathname);
        setPlacedPaymentMethod("razorpay-online");
        setPlacedTotal(resolvedTotal);
        setOrderId(resolvedId);
        clear();
        toast.success("Razorpay payment verified! Order confirmed.");
      })
      .catch(() => {
        if (cancelled) return;
        const msg =
          "Could not verify the Razorpay payment callback automatically. Please contact us with your payment ID.";
        setPaymentError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (!cancelled) setIsVerifyingReturn(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clear]);

  if (isVerifyingReturn) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" />
        <h2 className="mt-4 font-display text-2xl font-medium text-primary">
          Verifying your Razorpay payment…
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please wait a moment while we confirm your transaction securely.
        </p>
      </div>
    );
  }

  if (orderId)
    return (
      <>
        <PageHero
          eyebrow="Order Confirmed"
          title={
            <>
              Thank You for Your <em>Order!</em>
            </>
          }
          subtitle={`Order #${orderId} is being freshly packed at our kitchen and prepared for dispatch.`}
          image={HERO_IMG}
          badge={
            placedPaymentMethod === "razorpay-online"
              ? "Payment Verified · Order Confirmed"
              : placedPaymentMethod === "upi-qr"
                ? "Order Received · Awaiting UPI Verification"
                : "Order Placed Successfully"
          }
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Order Confirmed" }]}
        />
        <div className="mx-auto max-w-lg px-6 py-16 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-sm">
            <CheckCircle2 className="h-10 w-10 stroke-[1.75]" />
          </div>
          <h2 className="font-display text-3xl font-medium text-primary">
            Your crunch is on the way!
          </h2>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            {placedPaymentMethod === "razorpay-online"
              ? `Your online Razorpay payment${placedTotal > 0 ? ` of ${formatINR(placedTotal)}` : ""} for order #${orderId} has been verified. Your tracking ID will be sent via SMS & Email.`
              : placedPaymentMethod === "upi-qr"
                ? `We have received your order #${orderId} for ${formatINR(placedTotal)}. Our Mumbai team will verify your UPI payment and confirm dispatch via SMS & Email.`
                : `We have received your Cash on Delivery order #${orderId}. Please keep ${formatINR(placedTotal)} ready at the time of delivery. Your tracking ID will be sent via SMS & Email.`}
          </p>
          <Link to="/products" className="btn-warm mt-8">
            Continue Shopping →
          </Link>
        </div>
      </>
    );

  return (
    <>
      <PageHero
        eyebrow="Final Step"
        title={
          <>
            Complete Your <em>Order</em>
          </>
        }
        subtitle="Delivery across India."
        image={HERO_IMG}
        badge="Secure Checkout · Direct Kitchen Dispatch"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Cart", to: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="mx-auto max-w-5xl px-6 py-14">
        {lines.length === 0 ? (
          <div className="rounded-2xl border border-border/80 bg-card p-12 text-center shadow-sm">
            <p className="text-muted-foreground">Your shopping bag is empty.</p>
            <Link to="/products" className="btn-warm mt-6">
              Browse Flavours →
            </Link>
          </div>
        ) : (
          <form
            className="grid gap-10 md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_340px]"
            onSubmit={async (e) => {
              e.preventDefault();
              setPaymentError(null);
              const newId = `SH${Date.now().toString().slice(-6)}`;
              const itemsSummary = lines
                .map((l) => `${l.product.name} (${l.product.weight || "200g"}) × ${l.qty}`)
                .join(", ");

              if (paymentMethod === "razorpay-online") {
                setIsRedirecting(true);
                try {
                  const pendingOrder: PendingRazorpayOrder = {
                    id: newId,
                    customer: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    address: address.trim(),
                    city: `${city.trim()}, ${state.trim()} - ${pin.trim()}`,
                    items: itemsSummary,
                    total,
                  };

                  const [orderRes] = await Promise.all([
                    postJson<CreateOrderResponse>(CREATE_ORDER_ENDPOINT, {
                      orderId: newId,
                      customer: {
                        name: pendingOrder.customer,
                        email: pendingOrder.email,
                        phone: pendingOrder.phone,
                      },
                      address: pendingOrder.address,
                      city: pendingOrder.city,
                      items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
                      ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
                    }),
                    loadRazorpayCheckoutScript(),
                  ]);

                  if (!orderRes.keyId || !orderRes.razorpayOrderId || !orderRes.amount) {
                    throw new Error(orderRes.error || "Could not initialize Razorpay checkout.");
                  }

                  const RazorpayCtor = window.Razorpay;
                  if (!RazorpayCtor) {
                    throw new Error("Razorpay Checkout failed to initialize.");
                  }

                  const rzp = new RazorpayCtor({
                    key: orderRes.keyId,
                    amount: orderRes.amount,
                    currency: orderRes.currency || "INR",
                    order_id: orderRes.razorpayOrderId,
                    name: "SAIHIRA ASAL",
                    description: orderRes.description || `Order #${newId}`,
                    image: `${window.location.origin}/favicon.png`,
                    prefill: {
                      name: pendingOrder.customer,
                      email: pendingOrder.email,
                      contact: orderRes.contact || pendingOrder.phone,
                    },
                    notes: {
                      order_id: newId,
                      store: "SAIHIRA ASAL",
                    },
                    theme: {
                      color: "#C8501E",
                    },
                    modal: {
                      ondismiss: () => {
                        setIsRedirecting(false);
                      },
                    },
                    handler: async (paymentResponse: RazorpaySuccessPayload) => {
                      setIsVerifyingReturn(true);
                      setPaymentError(null);
                      try {
                        const verifiedRes = await postJson<VerifyPaymentResponse>(
                          VERIFY_PAYMENT_ENDPOINT,
                          {
                            razorpayOrderId: paymentResponse.razorpay_order_id,
                            razorpayPaymentId: paymentResponse.razorpay_payment_id,
                            razorpaySignature: paymentResponse.razorpay_signature,
                            order: pendingOrder,
                          },
                        );

                        if (!verifiedRes.verified) {
                          const reason =
                            verifiedRes.reason ||
                            verifiedRes.error ||
                            "Payment signature verification failed.";
                          setPaymentError(reason);
                          toast.error(reason);
                          return;
                        }

                        const resolvedId = verifiedRes.order?.id || newId;
                        const resolvedTotal = verifiedRes.order?.total ?? total;
                        setPlacedPaymentMethod("razorpay-online");
                        setPlacedTotal(resolvedTotal);
                        setOrderId(resolvedId);
                        clear();
                        toast.success(
                          verifiedRes.emailSent
                            ? "Payment verified! Order confirmed & emailed."
                            : "Payment verified! Order confirmed.",
                        );
                      } catch (verifyErr) {
                        const msg =
                          verifyErr instanceof Error && verifyErr.message
                            ? verifyErr.message
                            : "Payment completed, but verification failed. Please contact support with your payment ID.";
                        setPaymentError(msg);
                        toast.error(msg);
                      } finally {
                        setIsVerifyingReturn(false);
                        setIsRedirecting(false);
                      }
                    },
                  });

                  rzp.on("payment.failed", (failure: RazorpayFailurePayload) => {
                    const msg =
                      failure?.error?.description ||
                      "Payment failed or was declined. Please try again or use UPI QR / COD.";
                    setPaymentError(msg);
                    toast.error(msg);
                    setIsRedirecting(false);
                  });

                  rzp.open();
                  return;
                } catch (err) {
                  const message =
                    err instanceof Error && err.message
                      ? err.message
                      : "Could not open Razorpay right now. Please try UPI QR or Cash on Delivery.";
                  setPaymentError(message);
                  toast.error(message);
                  setIsRedirecting(false);
                  return;
                }
              }

              const trimmedRef = upiRef.trim();
              const cityCombined = `${city.trim()}, ${state.trim()} - ${pin.trim()}`;

              setIsRedirecting(true);
              try {
                const res = await fetch(SUBMIT_ORDER_ENDPOINT, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    orderId: newId,
                    customer: {
                      name: name.trim(),
                      email: email.trim(),
                      phone: phone.trim(),
                    },
                    address: address.trim(),
                    city: cityCombined,
                    items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
                    paymentMethod,
                    ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
                    ...(paymentMethod === "upi-qr" && trimmedRef ? { upiRef: trimmedRef } : {}),
                  }),
                });
                const ct = res.headers.get("content-type") ?? "";
                if (res.ok && ct.includes("application/json")) {
                  const data = (await res.json()) as {
                    order?: { id?: string; total?: number };
                    emailSent?: boolean;
                  };
                  toast.success(
                    data.emailSent
                      ? "Order placed and sent to our kitchen email!"
                      : "Order placed and saved to our store CRM!",
                  );
                  setPlacedPaymentMethod(paymentMethod);
                  setPlacedTotal(data.order?.total ?? total);
                  setOrderId(data.order?.id ?? newId);
                  clear();
                  return;
                }
                if (ct.includes("application/json") && !res.ok) {
                  const errBody = (await res.json().catch(() => ({}))) as { error?: string };
                  throw new Error(errBody.error || "Could not submit order right now.");
                }
              } catch (err) {
                if (err instanceof Error && err.message && !err.message.includes("Failed to fetch")) {
                  setPaymentError(err.message);
                  toast.error(err.message);
                  setIsRedirecting(false);
                  return;
                }
              } finally {
                setIsRedirecting(false);
              }

              // Fallback for local Vite dev (no PHP backend)
              addOrder({
                id: newId,
                customer: name || "Patron Customer",
                email: email || "customer@example.com",
                phone: phone || "+91 98765 43210",
                address,
                city: cityCombined,
                items: itemsSummary,
                total,
                status: "Processing",
                source: "Store Checkout",
                paymentMode: paymentMethod === "upi-qr" ? "UPI Direct" : "Cash on Delivery",
                paymentStatus: "Pending",
                ...(paymentMethod === "upi-qr" && trimmedRef ? { gatewayRef: trimmedRef } : {}),
                note:
                  paymentMethod === "upi-qr"
                    ? `Razorpay UPI QR · ${trimmedRef ? `UTR: ${trimmedRef}` : "Payment verification pending"}`
                    : "Cash on Delivery · Fresh batch dispatch",
              });

              setPlacedPaymentMethod(paymentMethod);
              setPlacedTotal(total);
              setOrderId(newId);
              clear();
            }}
          >
            <div className="space-y-6">
              <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
                <h3 className="font-display text-2xl font-medium text-primary mb-4">
                  Delivery Details
                </h3>
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Full Name *
                      </label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Phone Number *
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="field"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="For order tracking & invoice"
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      Complete Address *
                    </label>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat/House no., building, street"
                      className="field"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        City *
                      </label>
                      <input
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        State *
                      </label>
                      <input
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State"
                        className="field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        PIN Code *
                      </label>
                      <input
                        required
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="6-digit PIN"
                        pattern="[0-9]{6}"
                        className="field"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
                <h3 className="font-display text-2xl font-medium text-primary mb-4">
                  Payment Method
                </h3>
                {paymentError && (
                  <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                    {paymentError}
                  </div>
                )}
                <div className="space-y-3">
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      paymentMethod === "razorpay-online"
                        ? "border-accent bg-accent/5"
                        : "border-border bg-secondary/20 hover:border-accent/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      value="razorpay-online"
                      checked={paymentMethod === "razorpay-online"}
                      onChange={() => {
                        setPaymentMethod("razorpay-online");
                        setPaymentError(null);
                      }}
                      className="mt-1 accent-accent"
                    />
                    <div className="flex-1">
                      <span className="flex items-center gap-2 font-semibold text-primary">
                        <CreditCard className="h-4 w-4 text-accent" />
                        <span>Pay Online with Razorpay</span>
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        Opens branded Razorpay Checkout with live UPI QR, Cards, Netbanking, Wallet &amp; Pay Later
                      </span>
                    </div>
                  </label>

                  {paymentMethod === "razorpay-online" && (
                    <div className="rounded-xl border border-border/80 bg-[#FAF6F0]/70 px-5 py-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-2.5">
                      <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                      <span>
                        Clicking <strong className="text-primary">Pay with Razorpay</strong> opens
                        the secure Razorpay Checkout popup for{" "}
                        <strong className="text-primary">{formatINR(total)}</strong> with your
                        mobile number pre-filled — showing UPI QR, Cards, Netbanking, and Wallets.
                        Your Key Secret stays strictly on the server.
                      </span>
                    </div>
                  )}

                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      paymentMethod === "upi-qr"
                        ? "border-accent bg-accent/5"
                        : "border-border bg-secondary/20 hover:border-accent/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      value="upi-qr"
                      checked={paymentMethod === "upi-qr"}
                      onChange={() => {
                        setPaymentMethod("upi-qr");
                        setPaymentError(null);
                      }}
                      className="mt-1 accent-accent"
                    />
                    <div className="flex-1">
                      <span className="flex items-center gap-2 font-semibold text-primary">
                        <QrCode className="h-4 w-4 text-accent" />
                        <span>Scan & Pay via Razorpay UPI QR</span>
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        Pay securely using Google Pay, PhonePe, Paytm, or any BHIM UPI app
                      </span>
                    </div>
                  </label>

                  {paymentMethod === "upi-qr" && (
                    <div className="rounded-xl border border-border/80 bg-[#FAF6F0]/70 p-5 sm:p-6">
                      <div className="grid gap-6 sm:grid-cols-[200px_1fr] items-center">
                        <div className="mx-auto w-full max-w-[200px] overflow-hidden rounded-xl border border-border/80 bg-white p-2 shadow-sm">
                          <img
                            src={RAZORPAY_QR_CROPPED_SRC}
                            alt="SAIHIRA Razorpay UPI QR Code"
                            className="aspect-square h-auto w-full rounded-md object-contain"
                          />
                          <p className="mt-1.5 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Scan with any UPI app
                          </p>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                              Amount Payable
                            </p>
                            <p className="font-display text-3xl font-semibold text-primary">
                              {formatINR(total)}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                              Scan the cropped Razorpay QR code with Google Pay, PhonePe, Paytm, or
                              any UPI app, pay <strong className="text-primary">{formatINR(total)}</strong>,
                              and place your order. Our team will verify your payment before
                              dispatch.
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2.5">
                            <a
                              href={RAZORPAY_QR_FULL_SRC}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:border-accent hover:text-accent"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Open Full QR</span>
                            </a>
                            <a
                              href={RAZORPAY_QR_CROPPED_SRC}
                              download="saihira-razorpay-qr.png"
                              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:border-accent hover:text-accent"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download QR</span>
                            </a>
                          </div>

                          <div>
                            <label
                              htmlFor="upi-ref"
                              className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1"
                            >
                              UPI Transaction ID / UTR (Optional)
                            </label>
                            <input
                              id="upi-ref"
                              value={upiRef}
                              onChange={(e) => setUpiRef(e.target.value)}
                              placeholder="e.g. 432156789012 for faster verification"
                              className="field"
                            />
                          </div>

                          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>Powered by Razorpay · Verified manually before dispatch</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      paymentMethod === "cod"
                        ? "border-accent bg-accent/5"
                        : "border-border bg-secondary/20 hover:border-accent/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => {
                        setPaymentMethod("cod");
                        setPaymentError(null);
                      }}
                      className="mt-1 accent-accent"
                    />
                    <div className="flex-1">
                      <span className="flex items-center gap-2 font-semibold text-primary">
                        <Banknote className="h-4 w-4 text-accent" />
                        <span>Cash on Delivery</span>
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        Pay in cash when your fresh batch arrives at your doorstep
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <Summary
              subtotal={subtotal}
              ship={ship}
              discount={discount}
              {...(appliedCoupon ? { couponCode: appliedCoupon.code } : {})}
            >
              <div className="mt-4 border-t border-border/70 pt-3">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
                    <div>
                      <span className="font-mono font-bold text-emerald-700">
                        {appliedCoupon.code}
                      </span>
                      <span className="ml-1.5 text-emerald-700/90">applied</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                        setCouponError(null);
                      }}
                      className="font-semibold text-destructive hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="coupon-code"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Promo Coupon
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="coupon-code"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          setCouponError(null);
                        }}
                        placeholder="e.g. ASAL20"
                        className="field py-2 text-xs font-mono uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={isApplyingCoupon}
                        className="shrink-0 rounded-md border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs font-semibold text-primary hover:bg-accent/20 cursor-pointer disabled:opacity-60"
                      >
                        {isApplyingCoupon ? "…" : "Apply"}
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-destructive">{couponError}</p>}
                  </div>
                )}
              </div>
              <ul className="mt-4 space-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                {lines.map((l) => (
                  <li key={l.slug} className="flex justify-between">
                    <span>
                      {l.product.name} × {l.qty}
                    </span>
                    <span className="font-medium text-primary">
                      {formatINR(l.qty * l.product.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="submit"
                disabled={isRedirecting}
                className="btn-warm mt-6 w-full justify-center whitespace-nowrap px-5 py-3.5 text-xs tracking-[0.12em] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isRedirecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Opening…</span>
                  </>
                ) : paymentMethod === "razorpay-online" ? (
                  <>
                    <span>Pay with Razorpay</span>
                    <span>→</span>
                  </>
                ) : (
                  <>
                    <span>Place Order Now</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </Summary>
          </form>
        )}
      </div>
    </>
  );
}
