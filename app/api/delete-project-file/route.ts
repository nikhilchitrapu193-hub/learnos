import {
    NextRequest,
    NextResponse,
  } from "next/server";
  
  import { supabase } from "@/lib/supabase";
  
  export async function POST(
    req: NextRequest
  ) {
    try {
      const body =
        await req.json();
  
      const {
        fileId,
        fileUrl,
      } = body;
  
      if (!fileId) {
        return NextResponse.json(
          {
            error:
              "Missing fileId",
          },
          { status: 400 }
        );
      }
  
      // DELETE DATABASE RECORD
      await supabase
        .from("project_files")
        .delete()
        .eq("id", fileId);
  
      // DELETE STORAGE FILE
      if (fileUrl) {
        const fileName =
          fileUrl
            .split("/")
            .pop();
  
        if (fileName) {
          await supabase.storage
            .from("uploads")
            .remove([
              fileName,
            ]);
        }
      }
  
      return NextResponse.json({
        success: true,
      });
    } catch (error: any) {
      console.log(error);
  
      return NextResponse.json(
        {
          error:
            error.message,
        },
        { status: 500 }
      );
    }
  }