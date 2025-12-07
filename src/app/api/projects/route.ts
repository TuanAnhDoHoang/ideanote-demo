import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';
import { verifyToken } from '@/lib/auth';

async function getUserId(request: NextRequest): Promise<string | null> {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId || null;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const projects = await Project.find({ userId }).sort({ updatedAt: -1 });

    return NextResponse.json({
      success: true,
      projects: projects.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        description: p.description,
        ideaDescription: p.ideaDescription,
        guidedQuestions: p.guidedQuestions,
        aiAdvice: p.aiAdvice,
        prototypeCode: p.prototypeCode,
        projectFiles: p.projectFiles,
        hostLink: p.hostLink,
        paymentStatus: p.paymentStatus,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
    });
  } catch (error: any) {
    console.error('Get projects error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description } = body;

    if (!name || !description) {
      return NextResponse.json(
        { error: 'Name and description are required' },
        { status: 400 }
      );
    }

    const project = await Project.create({
      userId,
      name,
      description,
      paymentStatus: 'pending',
    });

    return NextResponse.json({
      success: true,
      project: {
        id: project._id.toString(),
        name: project.name,
        description: project.description,
        paymentStatus: project.paymentStatus,
      },
    });
  } catch (error: any) {
    console.error('Create project error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// export async function PATCH(request: NextRequest) {
//   try {
//     await connectDB();
//     const userId = getUserId(request);
//     if (!userId) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }
//     const body = await request.json();
//     const { id, ideaDescription } = body;
//     if (!id || !ideaDescription) {
//       return NextResponse.json({ error: 'ID and idea description are required' }, { status: 400 });
//     }
//     const project = await Project.findOneAndUpdate({ _id: id, userId }, { $set: { ideaDescription } }, { new: true });
//     if (!project) {
//       return NextResponse.json({ error: 'Project not found' }, { status: 404 });
//     }
//     return NextResponse.json({
//       success: true,
//       project: {
//         id: project._id.toString(),
//         ideaDescription: project.ideaDescription,
//       }
//     });
//   } catch (error: any) {
//     console.error('Update project error:', error);
//     return NextResponse.json(
//       { error: error.message || 'Internal server error' },
//       { status: 500 }
//     );
//   }
// }
