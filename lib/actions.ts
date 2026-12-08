"use server";

import { auth } from "@/auth";
import { parseServerActionResponse } from "./utils";
import slugify from "slugify";
import { writeClient } from "@/sanity/lib/write-client";
import { formSchema } from "./validation";

export const createPitch = async (
  state: object,
  form: FormData,
  pitch: string
) => {
  const session = await auth();

  if (!session)
    return parseServerActionResponse({
      error: "Not signed in",
      status: "ERROR",
    });

  const formValues = {
    title: form.get("title")?.toString() ?? "",
    description: form.get("description")?.toString() ?? "",
    category: form.get("category")?.toString() ?? "",
    link: form.get("link")?.toString() ?? "",
    pitch,
  };

  const parsed = formSchema.safeParse(formValues);
  if (!parsed.success) {
    return parseServerActionResponse({
      error: "Invalid startup details",
      status: "ERROR",
    });
  }

  if (!session.id) {
    return parseServerActionResponse({
      error: "Unable to identify the signed-in author",
      status: "ERROR",
    });
  }

  const { title, description, category, link } = parsed.data;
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
      pitch,
    };

    const result = await writeClient.create({ _type: "startup", ...startup });

    return parseServerActionResponse({
      ...result,
      error: "",
      status: "SUCCESS",
    });
  } catch (error) {
    return parseServerActionResponse({
      error: "Unable to create startup pitch",
      status: "ERROR",
    });
  }
};
