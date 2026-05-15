import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();

    const path = body.path;

    if (!path) {
      return NextResponse.json(
        {
          success: false,
          error: "No file path provided",
        },
        { status: 400 }
      );
    }

    const { error } = await supabase.storage
      .from("uploads")
      .remove([path]);

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}