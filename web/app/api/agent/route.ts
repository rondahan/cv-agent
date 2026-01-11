import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { fileURLToPath } from 'url';

// Import the mastra instance from cv-builder
let masterAgent: any;

async function getAgent() {
  if (!masterAgent) {
    try {
      // Try multiple import strategies
      let mastraModule;
      const importErrors: string[] = [];
      
      // Strategy 1: Relative path (works if Next.js can resolve it)
      try {
        console.log('Attempting relative import...');
        mastraModule = await import('../../../cv-builder/src/mastra/index');
        console.log('Relative import succeeded');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        importErrors.push(`Relative import failed: ${errorMsg}`);
        console.log('Relative import failed, trying absolute path...');
        
        // Strategy 2: Absolute path using process.cwd()
        try {
          const workspaceRoot = process.cwd().includes('/web') 
            ? path.resolve(process.cwd(), '..')
            : process.cwd();
          const mastraIndexPath = path.join(workspaceRoot, 'cv-builder', 'src', 'mastra', 'index.ts');
          // Convert to file:// URL for ES module import
          const fileUrl = `file://${mastraIndexPath}`;
          mastraModule = await import(fileUrl);
          console.log('Absolute path import succeeded');
        } catch (absErr) {
          const absErrorMsg = absErr instanceof Error ? absErr.message : String(absErr);
          importErrors.push(`Absolute import failed: ${absErrorMsg}`);
          throw new Error(`All import strategies failed:\n${importErrors.join('\n')}`);
        }
      }
      
      console.log('Module imported successfully. Available exports:', Object.keys(mastraModule));
      
      // Try to get masterAgent directly, or from mastra instance
      masterAgent = mastraModule.masterAgent || mastraModule.mastra?.getAgent('master-agent');
      
      if (!masterAgent) {
        console.error('Master agent not found in module.');
        console.error('mastraModule.masterAgent:', mastraModule.masterAgent);
        console.error('mastraModule.mastra:', mastraModule.mastra);
        if (mastraModule.mastra) {
          console.error('Mastra instance methods:', Object.keys(mastraModule.mastra));
        }
        return { masterAgent: null };
      }
      console.log('Master agent loaded successfully');
    } catch (error) {
      console.error('Error loading agent:', error);
      if (error instanceof Error) {
        console.error('Error details:', error.message);
        console.error('Stack:', error.stack);
      }
      return { masterAgent: null };
    }
  }
  return { masterAgent };
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const { masterAgent } = await getAgent();
    
    if (!masterAgent) {
      console.error('Master agent is null');
      return NextResponse.json(
        { error: 'Agent not available' },
        { status: 500 }
      );
    }

    const response = await masterAgent.generate([
      {
        role: 'user',
        content: message,
      },
    ]);

    return NextResponse.json({
      text: response.text,
      success: true,
    });
  } catch (error) {
    console.error('Agent error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      },
      { status: 500 }
    );
  }
}

