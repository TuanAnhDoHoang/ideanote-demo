import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { generateToken, comparePassword, hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { method, username, password, email, suiAddress, walletAddress, enokiKeyId } = body;

    if (method === 'traditional') {
      // Traditional login
      if (!username || !password) {
        return NextResponse.json(
          { error: 'Username and password are required' },
          { status: 400 }
        );
      }

      const user = await User.findOne({
        $or: [{ username }, { email: username }],
        authMethod: 'traditional',
      });

      if (!user || !user.password) {
        return NextResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        );
      }

      const isValidPassword = await comparePassword(password, user.password);

      if (!isValidPassword) {
        return NextResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        );
      }

      const token = generateToken({
        userId: user._id.toString(),
        authMethod: 'traditional',
      });

      return NextResponse.json({
        success: true,
        token,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          authMethod: user.authMethod,
        },
      });
    } else if (method === 'web3') {
      // Web3 login with wallet
      if (!walletAddress) {
        return NextResponse.json(
          { error: 'Wallet address is required' },
          { status: 400 }
        );
      }

      let user = await User.findOne({
        walletAddress,
        authMethod: 'web3',
      });

      if (!user) {
        // Create new user if doesn't exist
        user = await User.create({
          walletAddress,
          authMethod: 'web3',
        });
      }

      const token = generateToken({
        userId: user._id.toString(),
        authMethod: 'web3',
      });

      return NextResponse.json({
        success: true,
        token,
        user: {
          id: user._id.toString(),
          walletAddress: user.walletAddress,
          authMethod: user.authMethod,
        },
      });
    } else if (method === 'enoki') {
      // Enoki passkey login
      if (!enokiKeyId || !suiAddress) {
        return NextResponse.json(
          { error: 'Enoki key ID and Sui address are required' },
          { status: 400 }
        );
      }

      let user = await User.findOne({
        enokiKeyId,
        authMethod: 'enoki',
      });

      if (!user) {
        // Create new user if doesn't exist
        user = await User.create({
          enokiKeyId,
          suiAddress,
          authMethod: 'enoki',
        });
      }

      const token = generateToken({
        userId: user._id.toString(),
        authMethod: 'enoki',
      });

      return NextResponse.json({
        success: true,
        token,
        user: {
          id: user._id.toString(),
          suiAddress: user.suiAddress,
          enokiKeyId: user.enokiKeyId,
          authMethod: user.authMethod,
        },
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid authentication method' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

