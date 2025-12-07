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

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, paymentMethod, transactionId, amount } = body;

    if (!projectId || !paymentMethod) {
      return NextResponse.json(
        { error: 'Project ID and payment method are required' },
        { status: 400 }
      );
    }

    const project = await Project.findOne({
      _id: projectId,
      userId,
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Update payment status
    project.paymentStatus = 'paid';
    project.paymentMethod = paymentMethod;
    if (transactionId) {
      project.paymentTransactionId = transactionId;
    }
    await project.save();

    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      project: {
        id: project._id.toString(),
        paymentStatus: project.paymentStatus,
        paymentMethod: project.paymentMethod,
      },
    });
  } catch (error: any) {
    console.error('Payment error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

