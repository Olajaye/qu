import { useState, useEffect } from "react";
import {
  X,
  Package,
  Clock,
  DollarSign,
  CreditCard,
  Flag,
  Users,
  Calendar,
} from "lucide-react";

import Image from "next/image";
import type { Gig } from "@/types/gig";
import { useAppSelector } from "@/store/hooks";
import { useLazyGetMyGigsQuery } from "@/api/gig";
import { Socket } from "socket.io-client";
import { useCreateCustomOfferMutation } from "@/api/customOffer";
import { toast } from "react-toastify";

interface CustomOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  socket: Socket | null;
  recipientName: string;
}

interface OfferFormData {
  selectedGig: Gig | null;
  paymentType: "single" | "hourly" | "retainer";
  revisions: number;
  delivery: number;
  frequency: string;
  term: number;
  price: string;
  description: string;
  couponEnabled: boolean;
  couponPercent: number;
  offerExpires: boolean;
  expiryDays: number;
  requestRequirements: boolean;
  includes: {
    scriptWriting: boolean;
    wordsIncluded: boolean;
    fullHD: boolean;
    background: boolean;
    overlayText: boolean;
    addLogo: boolean;
    customOutfit: boolean;
    greenScreen: boolean;
  };
}

const CustomOfferModal: React.FC<CustomOfferModalProps> = ({
  isOpen,
  onClose,
  recipientId,
  socket,
  recipientName,
}) => {
  const { user } = useAppSelector((state) => state.user);
  const [step, setStep] = useState<
    "select-gig" | "payment-type" | "offer-details"
  >("select-gig");
  const [userGigs, setUserGigs] = useState<Gig[]>([]);

  const [loading, setLoading] = useState(false);
  const [getMyGigs] = useLazyGetMyGigsQuery();
  const [createCustomOffer] = useCreateCustomOfferMutation();

  const [formData, setFormData] = useState<OfferFormData>({
    selectedGig: null,
    paymentType: "single",
    revisions: 0,
    delivery: 1,
    price: "",
    description: "",
    includes: {
      scriptWriting: false,
      wordsIncluded: false,
      fullHD: false,
      background: false,
      overlayText: false,
      addLogo: false,
      customOutfit: false,
      greenScreen: false,
    },
    offerExpires: false,
    expiryDays: 1,

    frequency: "once-a-week",
    requestRequirements: true,
    term: 3,
    couponEnabled: false,
    couponPercent: 5,

    // fine
  });

  // useEffect(() => {
  //   getMyGigs({})
  //     .unwrap()
  //     .then((res) => {
  //       setUserGigs(res.gigs);
  //     });
  // }, []);

  useEffect(() => {
    setLoading(true);
    getMyGigs({})
      .unwrap()
      .then((res) => {
        setUserGigs(res.gigs);
      })
      .catch((err) => {
        console.error("Failed to fetch gigs", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSendOffer = async () => {
    if (!formData.selectedGig || !user?._id) return;
    if (!socket) return;

    setLoading(true);
    try {
      const priceValue = parseFloat(formData.price);
      if (isNaN(priceValue)) {
        throw new Error("Invalid price format");
      }

      // Create offer payload
      const payload = {
        sender: user._id,
        receive: recipientId,
        gig: formData?.selectedGig?._id,
        payment_type: formData.paymentType,
        price: priceValue,
        delivery_days: formData.delivery,
        revisions: formData.revisions,
        description: formData.description,
        // includes: formData.includes,
        frequency: formData.frequency,
        months: formData.term,
        requestRequirements: formData.requestRequirements,
        couponEnabled: formData.couponEnabled,
        couponPercent: formData.couponPercent,
        expires_at: formData.offerExpires
          ? new Date(
              Date.now() + formData.expiryDays * 24 * 60 * 60 * 1000
            ).toISOString()
          : null,
        status: "pending",
      };

      const res = await createCustomOffer(payload).unwrap();

      toast.success("Custom Offer Created");

      onClose();
      resetForm();

      const messageData = {
        receiverId: recipientId,
        content: undefined,
        customOffer: res.data._id,
      };

      socket.emit("sendMessage", messageData);
    } catch (error: any) {
      console.error("Error sending custom offer:", error);
      toast.error("Error sending custom offer");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep("select-gig");
    setFormData({
      selectedGig: null,
      paymentType: "single",
      revisions: 0,
      delivery: 1,
      frequency: "once-a-week",
      term: 3,
      price: "",
      description: "",
      couponEnabled: false,
      couponPercent: 5,
      offerExpires: false,
      expiryDays: 1,
      requestRequirements: true,
      includes: {
        scriptWriting: false,
        wordsIncluded: false,
        fullHD: false,
        background: false,
        overlayText: false,
        addLogo: false,
        customOutfit: false,
        greenScreen: false,
      },
    });
  };

  const renderSelectGigStep = () => (
    <div className="p-6 bg-gray-900 text-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Select a Gig</h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          aria-label="Close modal"
        >
          <X className="h-5 w-5 text-gray-400 hover:text-gray-200" />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="h-8 w-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : userGigs && userGigs.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {userGigs.map((gig) => (
            <button
              key={gig._id}
              onClick={() => {
                setFormData((prev) => ({
                  ...prev,
                  selectedGig: gig,
                  price: gig.price.toString(),
                }));
                setStep("payment-type");
              }}
              className="w-full flex items-center space-x-4 p-4 border border-gray-700 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors text-left"
            >
              <div className="relative w-16 h-16 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                {gig.featuredImage ? (
                  <Image
                    src={gig.featuredImage}
                    alt={gig.title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="bg-indigo-900 text-indigo-300 text-xs px-2 py-1 rounded-full font-medium">
                    Vetted Pro
                  </span>
                </div>
                <h3 className="font-medium text-gray-100 mb-1 truncate">
                  {gig.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Package className="h-10 w-10 text-gray-500 mb-3" />
          <p className="text-gray-400 mb-4">
            You don’t have any gigs yet. Create one to continue.
          </p>
        </div>
      )}
    </div>
  );

  const renderPaymentTypeStep = () => (
    <div className="p-6 bg-gray-900 text-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">
          Choose how you want to get paid
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-400 hover:text-gray-200" />
        </button>
      </div>

      <p className="text-gray-400 mb-6">
        Select the option that best fits the project.{" "}
        <a href="#" className="text-indigo-400 hover:underline">
          Learn more
        </a>
      </p>

      <div className="space-y-4">
        {/* Single Payment */}
        <label className="flex items-start space-x-4 p-4 border border-gray-700 bg-gray-800 rounded-xl cursor-pointer hover:bg-gray-700 transition-colors">
          <input
            type="radio"
            name="paymentType"
            value="single"
            checked={formData.paymentType === "single"}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                paymentType: e.target.value as any,
              }))
            }
            className="mt-1"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <CreditCard className="h-5 w-5 text-gray-300" />
              <h3 className="font-medium text-gray-100">Single payment</h3>
            </div>
            <p className="text-sm text-gray-400">
              Get paid in full after each order is completed.
            </p>
          </div>
        </label>

        {/* Hourly */}
        <label className="flex items-start space-x-4 p-4 border border-gray-700 bg-gray-800 rounded-xl cursor-pointer hover:bg-gray-700 transition-colors">
          <input
            type="radio"
            name="paymentType"
            value="hourly"
            checked={formData.paymentType === "hourly"}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                paymentType: e.target.value as any,
              }))
            }
            className="mt-1"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <Clock className="h-5 w-5 text-gray-300" />
              <h3 className="font-medium text-gray-100">Hourly</h3>
              <span className="bg-red-900 text-red-300 text-xs px-2 py-1 rounded-full font-medium">
                New
              </span>
            </div>
            <p className="text-sm text-gray-400">
              Work flexibly and get paid weekly for the hours you worked.
            </p>
          </div>
        </label>

        {/* Retainer */}
        <label className="flex items-start space-x-4 p-4 border border-gray-700 bg-gray-800 rounded-xl cursor-pointer hover:bg-gray-700 transition-colors">
          <input
            type="radio"
            name="paymentType"
            value="retainer"
            checked={formData.paymentType === "retainer"}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                paymentType: e.target.value as any,
              }))
            }
            className="mt-1"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <Calendar className="h-5 w-5 text-gray-300" />
              <h3 className="font-medium text-gray-100">Retainer</h3>
            </div>
            <p className="text-sm text-gray-400">
              Ongoing work relationship with regular payments for continued
              services.
            </p>
          </div>
        </label>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={() => setStep("select-gig")}
          className="px-4 py-2 text-gray-400 hover:text-gray-200 transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => setStep("offer-details")}
          className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );

  const renderOfferDetailsStep = () => (
    <div className="p-6 max-h-[80vh] overflow-y-auto bg-gray-900 text-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-800 rounded-xl overflow-hidden flex items-center justify-center">
            {formData.selectedGig?.featuredImage ? (
              <img
                src={formData.selectedGig.featuredImage}
                alt={formData.selectedGig.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Package className="h-6 w-6 text-gray-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold">
              {formData.selectedGig?.title}
            </h2>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-800 rounded-xl transition-colors"
        >
          <X className="h-5 w-5 text-gray-400 hover:text-gray-200" />
        </button>
      </div>

      {/* Description */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">
          Describe your offer
        </label>
        <textarea
          value={formData.description}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, description: e.target.value }))
          }
          rows={4}
          maxLength={1500}
          className="w-full px-3 py-2 border border-gray-700 bg-gray-800 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          placeholder="Describe what you'll deliver for this custom offer..."
        />
        <p className="text-xs text-gray-400 mt-1">
          {formData.description.length}/1,500 characters
        </p>
      </div>

      {/* Payment section */}
      <div className="bg-gray-800 rounded-xl p-4 mb-6 border border-gray-700">
        <h3 className="font-medium mb-4">
          {formData.paymentType === "retainer"
            ? "Set up a retainer offer"
            : "Set up a single payment offer"}
        </h3>
        <p className="text-sm text-gray-400 mb-4">
          {formData.paymentType === "retainer"
            ? "Define the frequency, term, and pricing for your ongoing retainer."
            : "Define the terms of your offer and what it includes."}
        </p>

        {/* Retainer vs Single Payment */}
        {formData.paymentType === "retainer" ? (
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Frequency
              </label>
              <select
                value={formData.frequency}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    frequency: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value="once-a-week">Once a week</option>
                <option value="once-every-other-week">
                  Once every other week
                </option>
                <option value="once-a-month">Once a month</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Term</label>
              <select
                value={formData.term}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    term: parseInt(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value={3}>3 months</option>
                <option value={6}>6 months</option>
                <option value={9}>9 months</option>
                <option value={12}>12 months</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Price</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="$ 50000 max"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Revisions
              </label>
              <select
                value={formData.revisions}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    revisions: parseInt(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={5}>5</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Delivery</label>
              <select
                value={formData.delivery}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    delivery: parseInt(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value={1}>1 day</option>
                <option value={2}>2 days</option>
                <option value={3}>3 days</option>
                <option value={5}>5 days</option>
                <option value={7}>1 week</option>
                <option value={14}>2 weeks</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Price</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="$ 50000 max"
              />
            </div>
          </div>
        )}

        {/* Coupon toggle */}
        <div className="flex items-center space-x-3 mb-4">
          <input
            type="checkbox"
            id="coupon"
            checked={formData.couponEnabled}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                couponEnabled: e.target.checked,
              }))
            }
            className="rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
          />
          <label htmlFor="coupon" className="text-sm font-medium">
            Add a coupon <span className="text-gray-400">(20 left)</span>
          </label>
          {formData.couponEnabled && (
            <select
              value={formData.couponPercent}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  couponPercent: parseInt(e.target.value),
                }))
              }
              className="px-3 py-1 border border-gray-700 bg-gray-900 text-gray-100 rounded text-sm"
            >
              <option value={5}>5%</option>
              <option value={10}>10%</option>
              <option value={15}>15%</option>
              <option value={20}>20%</option>
            </select>
          )}
        </div>

        {/* Offer expires */}
        <div className="flex items-center space-x-3 mb-4">
          <input
            type="checkbox"
            id="expires"
            checked={formData.offerExpires}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                offerExpires: e.target.checked,
              }))
            }
            className="rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
          />
          <label htmlFor="expires" className="text-sm font-medium">
            Offer expires in
          </label>
          {formData.offerExpires && (
            <select
              value={formData.expiryDays}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  expiryDays: parseInt(e.target.value),
                }))
              }
              className="px-3 py-1 border border-gray-700 bg-gray-900 text-gray-100 rounded text-sm"
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>1 week</option>
            </select>
          )}
        </div>

        {/* Request requirements */}
        <div className="flex items-center space-x-3 mb-6">
          <input
            type="checkbox"
            id="requirements"
            checked={formData.requestRequirements}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                requestRequirements: e.target.checked,
              }))
            }
            className="rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
          />
          <label htmlFor="requirements" className="text-sm font-medium">
            Request for requirements
          </label>
        </div>
      </div>

      {/* Offer includes */}
      <div className="mb-6">
        <h4 className="font-medium mb-4">Offer includes</h4>
        <div className="space-y-3">
          {[
            { key: "scriptWriting", label: "Script writing" },
            { key: "wordsIncluded", label: "Words included" },
            { key: "fullHD", label: "Full HD (1080p)" },
            { key: "background", label: "Background" },
            { key: "overlayText", label: "Overlay text" },
            { key: "addLogo", label: "Add logo" },
            { key: "customOutfit", label: "Custom outfit" },
            { key: "greenScreen", label: "Green Screen" },
          ].map((item) => (
            <div key={item.key} className="flex items-center space-x-3">
              <input
                type="checkbox"
                id={item.key}
                checked={
                  formData.includes[item.key as keyof typeof formData.includes]
                }
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    includes: {
                      ...prev.includes,
                      [item.key]: e.target.checked,
                    },
                  }))
                }
                className="rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
              />
              <label htmlFor={item.key} className="text-sm">
                {item.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between pt-6 border-t border-gray-700">
        <button
          onClick={() => setStep("payment-type")}
          className="px-4 py-2 text-gray-400 hover:text-gray-200 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleSendOffer}
          disabled={loading || !formData.price}
          className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Sending..." : "Send offer"}
        </button>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-xl">
        {step === "select-gig" && renderSelectGigStep()}
        {step === "payment-type" && renderPaymentTypeStep()}
        {step === "offer-details" && renderOfferDetailsStep()}
      </div>
    </div>
  );
};

export default CustomOfferModal;
