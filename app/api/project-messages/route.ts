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
        projectId,
        role,
        content,
        provider,
      } = body;
  
      const { error } =
        await supabase
          .from(
            "project_messages"
          )
          .insert([
            {
              project_id:
                projectId,
  
              role,
  
              content,
  
              provider,
            },
          ]);
  
      if (error) {
        throw error;
      }
  
      return NextResponse.json({
        success: true,
      });
    } catch (error: any) {
      return NextResponse.json(
        {
          error:
            error.message,
        },
        { status: 500 }
      );
    }
  }