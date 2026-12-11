"use client";

import React, { useActionState, useState } from "react";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "./ui/button";
import { Send } from "lucide-react";
import { formSchema } from "@/lib/validation";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { createPitch } from "@/lib/actions";
import type { FormFieldErrors, PitchActionState } from "@/lib/validation";

const StartupForm = () => {
  const [errors, setErrors] = useState<FormFieldErrors>({});
  const [pitch, setPitch] = useState("");
  const { toast } = useToast();
  const router = useRouter();

  const handleFormSubmit = async (
    prevState: PitchActionState,
    formData: FormData
  ): Promise<PitchActionState> => {
    setErrors({});
    const formValues = {
      title: getFormText(formData, "title"),
      description: getFormText(formData, "description"),
      category: getFormText(formData, "category"),
      link: getFormText(formData, "link"),
      pitch,
    };
    const parsed = formSchema.safeParse(formValues);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        title: fieldErrors.title?.[0],
        description: fieldErrors.description?.[0],
        category: fieldErrors.category?.[0],
        link: fieldErrors.link?.[0],
        pitch: fieldErrors.pitch?.[0],
      });
      toast({
        title: "Error",
        description: "Please check your inputs and try again",
        variant: "destructive",
      });
      return { ...prevState, error: "Validation failed", status: "ERROR" };
    }

    try {
      const result = await createPitch(prevState, formData, pitch);

      if (result.status === "SUCCESS" && result._id) {
        toast({
          title: "Success",
          description: "Your startup pitch has been created successfully",
        });
        router.push(`/startup/${result._id}`);
      } else {
        setErrors(result.fieldErrors ?? {});
        toast({
          title: "Error",
          description: result.error || "Unable to create startup pitch",
          variant: "destructive",
        });
      }

      return result;
    } catch {
      const error = "An unexpected error has occurred";
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });

      return { ...prevState, error, status: "ERROR" };
    }
  };

  const [, formAction, isPending] = useActionState(handleFormSubmit, {
    error: "",
    status: "INITIAL",
  });

  return (
    <form action={formAction} className="startup-form">
      <div>
        <label htmlFor="title" className="startup-form_label">
          Title
        </label>
        <Input
          id="title"
          name="title"
          className="startup-form_input"
          required
          minLength={3}
          maxLength={100}
          placeholder="Startup Title"
        />

        {errors.title && <p className="startup-form_error">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="description" className="startup-form_label">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          className="startup-form_textarea"
          required
          minLength={20}
          maxLength={500}
          placeholder="Startup Description"
        />

        {errors.description && (
          <p className="startup-form_error">{errors.description}</p>
        )}
      </div>

      <div>
        <label htmlFor="category" className="startup-form_label">
          Category
        </label>
        <Input
          id="category"
          name="category"
          className="startup-form_input"
          required
          minLength={3}
          maxLength={20}
          placeholder="Startup Category (e.g. Tech, Health, Education)"
        />

        {errors.category && (
          <p className="startup-form_error">{errors.category}</p>
        )}
      </div>

      <div>
        <label htmlFor="link" className="startup-form_label">
          Image URL
        </label>
        <Input
          id="link"
          name="link"
          type="url"
          className="startup-form_input"
          required
          maxLength={2048}
          placeholder="Startup Image URL"
        />

        {errors.link && <p className="startup-form_error">{errors.link}</p>}
      </div>

      <div data-color-mode="light">
        <label htmlFor="pitch" className="startup-form_label">
          Pitch
        </label>

        <MDEditor
          value={pitch}
          onChange={(value) => setPitch(value ?? "")}
          id="pitch"
          preview="edit"
          height={300}
          style={{ borderRadius: 20, overflow: "hidden" }}
          textareaProps={{
            placeholder:
              "Briefly describe your idea and what problem it solves.",
            minLength: 10,
            maxLength: 5000,
          }}
          previewOptions={{ disallowedElements: ["style"] }}
        />
        {errors.pitch && <p className="startup-form_error">{errors.pitch}</p>}
      </div>

      <Button
        type="submit"
        className="startup-form_btn text-white"
        disabled={isPending}
      >
        {isPending ? "Submitting..." : "Submit Your Pitch"}
        <Send className="size-6 ml-2" />
      </Button>
    </form>
  );
};

export default StartupForm;

function getFormText(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
