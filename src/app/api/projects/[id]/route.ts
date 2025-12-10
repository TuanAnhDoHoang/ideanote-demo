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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = params.id;

    const project = await Project.findOne({
      _id: id,
      userId,
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      project: {
        id: project._id.toString(),
        name: project.name,
        description: project.description,
        ideaDescription: project.ideaDescription,
        guidedQuestions: project.guidedQuestions,
        aiAdvice: project.aiAdvice,
        prototypeCode: project.prototypeCode,
        projectFiles: project.projectFiles,
        hostLink: project.hostLink,
        walrusStorageId: project.walrusStorageId,
        walrusSiteId: project.walrusSiteId,
        paymentStatus: project.paymentStatus,
        paymentMethod: project.paymentMethod,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Get project error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      description,
      ideaDescription,
      guidedQuestions,
      aiAdvice,
      prototypeCode,
      projectFiles,
      hostLink,
    } = body;

    // Build update object with only provided fields
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (ideaDescription !== undefined) updateData.ideaDescription = ideaDescription;
    if (guidedQuestions !== undefined) updateData.guidedQuestions = guidedQuestions;
    if (aiAdvice !== undefined) updateData.aiAdvice = aiAdvice;
    if (prototypeCode !== undefined) updateData.prototypeCode = prototypeCode;
    if (projectFiles !== undefined) updateData.projectFiles = projectFiles;
    if (hostLink !== undefined) updateData.hostLink = hostLink;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    const project = await Project.findOneAndUpdate(
      { _id: params.id, userId },
      { $set: updateData },
      { new: true }
    );

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      project: {
        id: project._id.toString(),
        name: project.name,
        description: project.description,
        ideaDescription: project.ideaDescription,
        guidedQuestions: project.guidedQuestions,
        aiAdvice: project.aiAdvice,
        prototypeCode: project.prototypeCode,
        projectFiles: project.projectFiles,
        hostLink: project.hostLink,
        paymentStatus: project.paymentStatus,
        paymentMethod: project.paymentMethod,
      },
    });
  } catch (error: any) {
    console.error('Update project error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const project = await Project.findOneAndDelete({ _id: params.id, userId });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  }
  catch (error: any) {
    console.error('Delete project error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}