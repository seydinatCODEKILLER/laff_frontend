"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bike, Building2, Check, Package, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FormError } from "@/components/shared/form-error";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/config/roles";
import { ROLE_HOME, ROUTES } from "@/config/routes";
import { asApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useRegister } from "../queries";
import { registerSchema, type RegisterValues } from "../schemas";
import { PasswordInput } from "./password-input";

const ROLE_OPTIONS = [
  {
    value: "CLIENT",
    title: "Client",
    description: "Je reçois des colis et je veux suivre mes livraisons.",
    icon: Package,
  },
  {
    value: "MERCHANT",
    title: "Commerçant",
    description: "J'ai une boutique et je veux faire livrer mes commandes.",
    icon: Store,
  },
  {
    value: "COURIER",
    title: "Livreur",
    description: "Je livre à moto ou en voiture et je veux des missions.",
    icon: Bike,
  },
  {
    value: "DELIVERY_COMPANY",
    title: "Entreprise de livraison",
    description: "Je gère une équipe de livreurs.",
    icon: Building2,
  },
] as const;

const STEPS = [
  { title: "Quel est votre profil ?", fields: ["role"] },
  { title: "Vos coordonnées", fields: ["firstName", "lastName", "phone", "email"] },
  { title: "Choisissez un mot de passe", fields: ["password", "confirmPassword"] },
] as const;

const LAST_STEP = STEPS.length - 1;

export function RegisterForm() {
  const router = useRouter();
  const signUp = useRegister();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const busy = signUp.isPending || signUp.isSuccess;
  const selectedRole = useWatch({ control, name: "role" });

  function goTo(next: number) {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }

  async function onNext() {
    const valid = await trigger([...STEPS[step].fields]);
    if (valid) goTo(step + 1);
  }

  function onSubmit(values: RegisterValues) {
    signUp.mutate(values, {
      onSuccess: (user) => {
        router.replace(ROLE_HOME[user.role]);
        router.refresh();
      },
    });
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (step < LAST_STEP) {
      event.preventDefault();
      void onNext();
      return;
    }
    void handleSubmit(onSubmit)(event);
  }

  const slide = reduceMotion ? 0 : 28;

  return (
    <div className="sm:min-h-140">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Étape {step + 1} sur {STEPS.length}
        </p>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <div key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full origin-left rounded-full bg-foreground"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
              />
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleFormSubmit} noValidate>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * slide, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: -d * slide, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            <h1 className="font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance font-stretch-94%">
              {STEPS[step].title}
            </h1>

            {step === 0 && (
              <fieldset className="mt-8">
                <legend className="sr-only">Votre profil</legend>
                <div className="grid gap-3">
                  {ROLE_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "group relative flex cursor-pointer items-start gap-4 rounded-xl border border-input bg-card p-4 transition-colors hover:border-foreground/50",
                        "has-checked:border-foreground has-checked:bg-brand/15 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                      )}
                    >
                      <input
                        type="radio"
                        value={option.value}
                        className="sr-only"
                        {...register("role")}
                      />
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary group-has-checked:bg-brand">
                        <option.icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-heading text-lg leading-tight font-bold">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex size-6 shrink-0 items-center justify-center rounded-full border border-input text-transparent group-has-checked:border-foreground group-has-checked:bg-foreground group-has-checked:text-background"
                      >
                        <Check className="size-3.5" />
                      </span>
                    </label>
                  ))}
                </div>
                {errors.role && (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    {errors.role.message}
                  </p>
                )}
              </fieldset>
            )}

            {step === 1 && (
              <div className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Prénom" htmlFor="firstName" error={errors.firstName?.message}>
                    <Input
                      id="firstName"
                      autoComplete="given-name"
                      autoFocus
                      className="h-11 px-3.5"
                      aria-invalid={!!errors.firstName}
                      {...register("firstName")}
                    />
                  </FormField>
                  <FormField label="Nom" htmlFor="lastName" error={errors.lastName?.message}>
                    <Input
                      id="lastName"
                      autoComplete="family-name"
                      className="h-11 px-3.5"
                      aria-invalid={!!errors.lastName}
                      {...register("lastName")}
                    />
                  </FormField>
                </div>

                <FormField
                  label="Téléphone"
                  htmlFor="phone"
                  error={errors.phone?.message}
                  hint="Numéro mobile. Exemple : 77 123 45 67"
                >
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="h-11 px-3.5"
                    aria-invalid={!!errors.phone}
                    {...register("phone")}
                  />
                </FormField>

                <FormField
                  label="E-mail (facultatif)"
                  htmlFor="email"
                  error={errors.email?.message}
                  hint="Nécessaire pour réinitialiser votre mot de passe et recevoir des notifications."
                >
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="h-11 px-3.5"
                    aria-invalid={!!errors.email}
                    {...register("email")}
                  />
                </FormField>
              </div>
            )}

            {step === 2 && (
              <div className="mt-8 space-y-5">
                <p className="text-muted-foreground">
                  Compte {selectedRole ? ROLE_LABELS[selectedRole].toLowerCase() : ""} pour{" "}
                  <span className="font-medium text-foreground">
                    {getValues("firstName")} {getValues("lastName")}
                  </span>
                  .
                </p>

                <FormError error={asApiError(signUp.error)} />

                <FormField
                  label="Mot de passe"
                  htmlFor="password"
                  error={errors.password?.message}
                  hint="8 caractères minimum"
                >
                  <PasswordInput
                    id="password"
                    autoComplete="new-password"
                    autoFocus
                    aria-invalid={!!errors.password}
                    {...register("password")}
                  />
                </FormField>
                <FormField
                  label="Confirmer le mot de passe"
                  htmlFor="confirmPassword"
                  error={errors.confirmPassword?.message}
                >
                  <PasswordInput
                    id="confirmPassword"
                    autoComplete="new-password"
                    aria-invalid={!!errors.confirmPassword}
                    {...register("confirmPassword")}
                  />
                </FormField>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              size="xl"
              onClick={() => goTo(step - 1)}
              disabled={busy}
            >
              Retour
            </Button>
          )}
          <Button type="submit" size="xl" className="flex-1" disabled={busy}>
            {step < LAST_STEP ? "Continuer" : busy ? "Création du compte…" : "Créer mon compte"}
          </Button>
        </div>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Déjà inscrit ?{" "}
        <Link
          href={ROUTES.login}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
