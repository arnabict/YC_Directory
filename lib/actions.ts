"use server";

import { auth } from "@/auth";
import slugify from "slugify";
import { writeClient } from "@/sanity/lib/write-client";
import { formSchema, type PitchActionState } from "./validation";

export const createPitch = async (
  _state: PitchActionState,
  form: FormData,
  pitch: string
): Promise<PitchActionState> => {
  const session = await auth();

  if (!session?.id) {
    return { error: "Not signed in", status: "ERROR" };
  }

  const formValues = {
    title: getFormText(form, "title"),
    description: getFormText(form, "description"),
    category: getFormText(form, "category"),
    link: getFormText(form, "link"),
    pitch,
  };

  const parsed = formSchema.safeParse(formValues);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).flatMap(
        ([field, messages]) =>
          messages?.length ? [[field, messages[0]]] : []
      )
    );

    return {
      error: "Please correct the highlighted fields",
      status: "ERROR",
      fieldErrors,
    };
  }

  const { title, description, category, link, pitch: validatedPitch } =
    parsed.data;
  const slug = slugify(title, { lower: true, strict: true });

  try {
    const startup = {
      title,
      description,
      category,
      image: link,
      views: 0,
      slug: {
        _type: "slug",
        current: slug,
      },
      author: {
        _type: "reference",
        _ref: session.id,
      },
      pitch: validatedPitch,
    };

    const result = await writeClient.create({ _type: "startup", ...startup });

    return {
      _id: result._id,
      error: "",
      status: "SUCCESS",
    };
  } catch (error) {
    console.error("Failed to create startup pitch", error);
    return {
      error: "Unable to create startup pitch",
      status: "ERROR",
    };
  }
};

function getFormText(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
