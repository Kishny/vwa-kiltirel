"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Send,
} from "lucide-react";
import {
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_LABELS,
  SUPPORT_TYPES,
  SUPPORT_TYPE_LABELS,
  type OrganizationType,
  type SupportType,
} from "@/lib/partnerships/constants";
import {
  needsAmount,
  needsContributionDetails,
  detailsLabelFor,
  type FieldErrors,
} from "@/lib/validators/partnershipSchema";

type Status = "idle" | "submitting" | "success" | "error";

const STEPS = [
  { id: 0, label: "Votre structure" },
  { id: 1, label: "Votre soutien" },
  { id: 2, label: "Votre message" },
] as const;

const inputClass =
  "w-full rounded-xl border border-vwa-dark/15 bg-white px-4 py-3 text-sm text-vwa-dark outline-none transition focus:border-vwa-primary focus:ring-2 focus:ring-vwa-primary/20 disabled:opacity-60";

const labelClass = "block text-sm font-medium text-vwa-dark/80 mb-1.5";
const errorClass = "mt-1.5 flex items-start gap-1.5 text-xs text-vwa-terracotta";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={errorClass} role="alert">
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export default function PartnershipForm({
  initialSupportType,
}: {
  initialSupportType?: SupportType;
}) {
  const reduceMotion = useReducedMotion();
  const formRef = useRef<HTMLDivElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [globalError, setGlobalError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [startedAt] = useState(() => Date.now());

  const [organizationName, setOrganizationName] = useState("");
  const [organizationType, setOrganizationType] = useState<OrganizationType | "">("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactFirstName, setContactFirstName] = useState("");
  const [contactLastName, setContactLastName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [supportTypes, setSupportTypes] = useState<SupportType[]>(
    initialSupportType ? [initialSupportType] : []
  );
  const [targetProject, setTargetProject] = useState("");
  const [estimatedAmount, setEstimatedAmount] = useState("");
  const [contributionDetails, setContributionDetails] = useState("");
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  // Champ leurre : masqué aux humains, rempli par les robots.
  const [honeypot, setHoneypot] = useState("");

  // Pas d'effet de synchronisation ici : le pré-remplissage se fait
  // à l'initialisation de l'état, et PartnershipFormSection remonte le
  // composant via sa `key` quand l'utilisateur choisit une autre forme
  // de soutien depuis les cartes.

  const showAmount = useMemo(() => needsAmount(supportTypes), [supportTypes]);
  const showDetails = useMemo(
    () => needsContributionDetails(supportTypes),
    [supportTypes]
  );
  const detailsLabel = useMemo(
    () => detailsLabelFor(supportTypes),
    [supportTypes]
  );

  function toggleSupportType(type: SupportType) {
    setSupportTypes((current) =>
      current.includes(type)
        ? current.filter((value) => value !== type)
        : [...current, type]
    );
    setFieldErrors((errors) => ({ ...errors, supportTypes: undefined }));
  }

  /** Validation locale d'une étape, pour ne pas laisser avancer à vide. */
  function validateStep(target: number): boolean {
    const errors: FieldErrors = {};

    if (target >= 1) {
      if (organizationName.trim().length < 2)
        errors.organizationName = "Indiquez le nom de votre structure.";
      if (!organizationType)
        errors.organizationType = "Sélectionnez un type de structure.";
      if (contactFirstName.trim().length < 2)
        errors.contactFirstName = "Indiquez votre prénom.";
      if (contactLastName.trim().length < 2)
        errors.contactLastName = "Indiquez votre nom.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()))
        errors.contactEmail = "Indiquez une adresse e-mail valide.";
    }

    if (target >= 2) {
      if (supportTypes.length === 0)
        errors.supportTypes = "Choisissez au moins une forme de soutien.";
      if (showDetails && contributionDetails.trim().length < 10)
        errors.contributionDetails = detailsLabel;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function goToStep(target: number) {
    if (target > step && !validateStep(target)) return;
    setStep(target);
    setGlobalError("");
    if (!reduceMotion) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!validateStep(2)) return;

    const errors: FieldErrors = {};
    if (message.trim().length < 20)
      errors.message = "Décrivez votre projet en quelques phrases.";
    if (!privacyAccepted)
      errors.privacyAccepted =
        "Merci de confirmer avoir pris connaissance de la politique de confidentialité.";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setStatus("submitting");
    setGlobalError("");

    try {
      const response = await fetch("/api/partenariats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName,
          organizationType,
          websiteUrl,
          contactFirstName,
          contactLastName,
          contactRole,
          contactEmail,
          contactPhone,
          supportTypes,
          targetProject,
          estimatedAmount: estimatedAmount === "" ? null : Number(estimatedAmount),
          contributionDetails,
          message,
          privacyAccepted,
          company_website: honeypot,
          formStartedAt: startedAt,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        setStatus("error");
        setFieldErrors(payload?.fieldErrors ?? {});
        setGlobalError(
          payload?.error ||
            "Votre demande n'a pas pu être envoyée. Merci de réessayer."
        );
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
      setGlobalError(
        "La connexion a échoué. Vérifiez votre réseau et réessayez, ou écrivez-nous directement."
      );
    }
  }

  if (status === "success") {
    return (
      <div
        className="rounded-[2rem] border border-vwa-dark/8 bg-white p-8 text-center shadow-lg sm:p-12"
        role="status"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-vwa-green/10">
          <CheckCircle2 className="h-8 w-8 text-vwa-green" aria-hidden="true" />
        </div>
        <h3 className="text-2xl font-bold text-vwa-dark">
          Votre demande nous est bien parvenue
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-vwa-dark/70">
          Merci pour votre proposition. Un membre de l&apos;association revient
          vers vous pour échanger sur vos objectifs et sur la forme que pourrait
          prendre notre collaboration. Un accusé de réception vient de vous être
          envoyé par e-mail.
        </p>
        <Link
          href="/evenements"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-vwa-dark/15 bg-white px-5 py-2.5 text-sm font-medium text-vwa-dark/80 transition hover:border-vwa-primary/40 hover:text-vwa-primary"
        >
          Découvrir notre programmation
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={formRef}
      className="rounded-[2rem] border border-vwa-dark/8 bg-white p-6 shadow-lg sm:p-9"
    >
      {/* Indicateur de progression */}
      <ol className="mb-8 flex flex-wrap items-center gap-2" aria-label="Étapes du formulaire">
        {STEPS.map((item, index) => {
          const isCurrent = index === step;
          const isDone = index < step;

          return (
            <li key={item.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToStep(index)}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isCurrent
                    ? "bg-vwa-primary text-white"
                    : isDone
                      ? "bg-vwa-primary/10 text-vwa-primary"
                      : "bg-vwa-dark/5 text-vwa-dark/50"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    isCurrent ? "bg-white/20" : "bg-vwa-dark/10"
                  }`}
                >
                  {index + 1}
                </span>
                {item.label}
              </button>
              {index < STEPS.length - 1 && (
                <span className="hidden h-px w-5 bg-vwa-dark/15 sm:block" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>

      <form onSubmit={handleSubmit} noValidate>
        {/* Champ leurre anti-robot : retiré du flux et de l'ordre de tabulation */}
        <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="company_website">Ne pas remplir ce champ</label>
          <input
            id="company_website"
            name="company_website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduceMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {step === 0 && (
              <>
                <div>
                  <label className={labelClass} htmlFor="organizationName">
                    Nom de l&apos;entreprise ou de l&apos;organisation *
                  </label>
                  <input
                    id="organizationName"
                    className={inputClass}
                    value={organizationName}
                    onChange={(event) => setOrganizationName(event.target.value)}
                    autoComplete="organization"
                  />
                  <FieldError message={fieldErrors.organizationName} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="organizationType">
                    Type de structure *
                  </label>
                  <select
                    id="organizationType"
                    className={inputClass}
                    value={organizationType}
                    onChange={(event) =>
                      setOrganizationType(event.target.value as OrganizationType)
                    }
                  >
                    <option value="">Sélectionnez…</option>
                    {ORGANIZATION_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {ORGANIZATION_TYPE_LABELS[type]}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.organizationType} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="contactFirstName">
                      Prénom *
                    </label>
                    <input
                      id="contactFirstName"
                      className={inputClass}
                      value={contactFirstName}
                      onChange={(event) => setContactFirstName(event.target.value)}
                      autoComplete="given-name"
                    />
                    <FieldError message={fieldErrors.contactFirstName} />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="contactLastName">
                      Nom *
                    </label>
                    <input
                      id="contactLastName"
                      className={inputClass}
                      value={contactLastName}
                      onChange={(event) => setContactLastName(event.target.value)}
                      autoComplete="family-name"
                    />
                    <FieldError message={fieldErrors.contactLastName} />
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="contactRole">
                    Fonction
                  </label>
                  <input
                    id="contactRole"
                    className={inputClass}
                    value={contactRole}
                    onChange={(event) => setContactRole(event.target.value)}
                    autoComplete="organization-title"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="contactEmail">
                      E-mail professionnel *
                    </label>
                    <input
                      id="contactEmail"
                      type="email"
                      className={inputClass}
                      value={contactEmail}
                      onChange={(event) => setContactEmail(event.target.value)}
                      autoComplete="email"
                    />
                    <FieldError message={fieldErrors.contactEmail} />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="contactPhone">
                      Téléphone
                    </label>
                    <input
                      id="contactPhone"
                      type="tel"
                      className={inputClass}
                      value={contactPhone}
                      onChange={(event) => setContactPhone(event.target.value)}
                      autoComplete="tel"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="websiteUrl">
                    Site internet
                  </label>
                  <input
                    id="websiteUrl"
                    className={inputClass}
                    placeholder="exemple.fr"
                    value={websiteUrl}
                    onChange={(event) => setWebsiteUrl(event.target.value)}
                    autoComplete="url"
                  />
                  <FieldError message={fieldErrors.websiteUrl} />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <fieldset>
                  <legend className={labelClass}>
                    Quelle forme de soutien envisagez-vous ? *
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SUPPORT_TYPES.map((type) => {
                      const checked = supportTypes.includes(type);
                      return (
                        <label
                          key={type}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                            checked
                              ? "border-vwa-primary bg-vwa-primary/5 text-vwa-dark"
                              : "border-vwa-dark/12 bg-white text-vwa-dark/75 hover:border-vwa-primary/40"
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 h-4 w-4 accent-[#1D5B6B]"
                            checked={checked}
                            onChange={() => toggleSupportType(type)}
                          />
                          <span>{SUPPORT_TYPE_LABELS[type]}</span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError message={fieldErrors.supportTypes} />
                </fieldset>

                <div>
                  <label className={labelClass} htmlFor="targetProject">
                    Projet ou événement que vous souhaitez soutenir
                  </label>
                  <input
                    id="targetProject"
                    className={inputClass}
                    placeholder="Un atelier, un événement, une action précise…"
                    value={targetProject}
                    onChange={(event) => setTargetProject(event.target.value)}
                  />
                </div>

                {/* Champs conditionnels : n'apparaissent que s'ils ont du sens */}
                <AnimatePresence>
                  {showAmount && (
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label className={labelClass} htmlFor="estimatedAmount">
                        Montant envisagé (facultatif)
                      </label>
                      <input
                        id="estimatedAmount"
                        type="number"
                        min={0}
                        step={10}
                        className={inputClass}
                        placeholder="En euros"
                        value={estimatedAmount}
                        onChange={(event) => setEstimatedAmount(event.target.value)}
                      />
                      <p className="mt-1.5 text-xs text-vwa-dark/50">
                        Purement indicatif, pour préparer notre échange. Il n&apos;y a
                        aucun montant minimum.
                      </p>
                      <FieldError message={fieldErrors.estimatedAmount} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showDetails && (
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label className={labelClass} htmlFor="contributionDetails">
                        {detailsLabel}
                      </label>
                      <textarea
                        id="contributionDetails"
                        rows={4}
                        className={inputClass}
                        value={contributionDetails}
                        onChange={(event) => setContributionDetails(event.target.value)}
                      />
                      <FieldError message={fieldErrors.contributionDetails} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label className={labelClass} htmlFor="message">
                    Votre message *
                  </label>
                  <textarea
                    id="message"
                    rows={7}
                    className={inputClass}
                    placeholder="Présentez votre structure, vos motivations et ce que vous aimeriez construire avec nous."
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                  />
                  <FieldError message={fieldErrors.message} />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-vwa-background/60 px-4 py-3.5 text-sm text-vwa-dark/80">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D5B6B]"
                    checked={privacyAccepted}
                    onChange={(event) => setPrivacyAccepted(event.target.checked)}
                  />
                  <span>
                    Je confirme avoir pris connaissance de la{" "}
                    <Link
                      href="/rgpd"
                      className="font-medium text-vwa-primary underline underline-offset-2"
                    >
                      politique de confidentialité
                    </Link>
                    . Les informations transmises servent uniquement au traitement
                    de cette demande et ne donnent lieu à aucune inscription à la
                    newsletter. *
                  </span>
                </label>
                <FieldError message={fieldErrors.privacyAccepted} />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {globalError && (
          <div
            className="mt-6 flex items-start gap-2 rounded-xl border border-vwa-terracotta/25 bg-vwa-terracotta/5 px-4 py-3 text-sm text-vwa-terracotta"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{globalError}</span>
          </div>
        )}

        <div ref={liveRegionRef} aria-live="polite" className="sr-only">
          {status === "submitting" ? "Envoi de votre demande en cours" : ""}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              className="inline-flex items-center gap-2 rounded-full border border-vwa-dark/15 bg-white px-5 py-2.5 text-sm font-medium text-vwa-dark/75 transition hover:border-vwa-primary/40 hover:text-vwa-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Précédent
            </button>
          ) : (
            <span />
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(step + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-xl"
            >
              Continuer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-vwa-primary to-vwa-dark px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Envoi en cours…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Envoyer ma demande
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
