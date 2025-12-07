import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  username?: string;
  email?: string;
  password?: string; // hashed password for traditional login
  suiAddress?: string; // for Web3 login
  enokiKeyId?: string; // for Enoki passkey
  walletAddress?: string; // for wallet-based login
  authMethod: 'traditional' | 'web3' | 'enoki';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    username: {
      type: String,
      unique: true,
      sparse: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
    },
    password: {
      type: String,
    },
    suiAddress: {
      type: String,
      unique: true,
      sparse: true,
    },
    enokiKeyId: {
      type: String,
      unique: true,
      sparse: true,
    },
    walletAddress: {
      type: String,
      unique: true,
      sparse: true,
    },
    authMethod: {
      type: String,
      enum: ['traditional', 'web3', 'enoki'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;

