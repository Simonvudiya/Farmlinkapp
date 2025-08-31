import {
  users,
  products,
  messages,
  educationalContent,
  transactions,
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type Message,
  type InsertMessage,
  type EducationalContent,
  type InsertEducationalContent,
  type Transaction,
  type InsertTransaction,
  type UserRole,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, like, isNotNull } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Role-based user operations
  updateUserRole(id: string, role: UserRole): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  suspendUser(id: string): Promise<void>;
  
  // Product operations
  createProduct(product: InsertProduct): Promise<Product>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsBySeller(sellerId: string): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  searchProducts(query: string): Promise<Product[]>;
  updateProductQuantity(id: string, quantity: number): Promise<void>;
  markProductUnavailable(id: string): Promise<void>;
  getAvailableProducts(): Promise<Product[]>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBetweenUsers(userId1: string, userId2: string): Promise<Message[]>;
  getConversations(userId: string): Promise<Message[]>;
  markMessagesAsRead(senderId: string, receiverId: string): Promise<void>;
  
  // Educational content operations
  createEducationalContent(content: InsertEducationalContent): Promise<EducationalContent>;
  getEducationalContent(): Promise<EducationalContent[]>;
  getEducationalContentByCategory(category: string): Promise<EducationalContent[]>;
  updateEducationalContent(id: string, content: Partial<InsertEducationalContent>): Promise<EducationalContent | undefined>;
  deleteEducationalContent(id: string): Promise<void>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByUser(userId: string): Promise<Transaction[]>;
  updateTransactionStatus(id: string, status: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserRole(id: string, role: UserRole): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async suspendUser(id: string): Promise<void> {
    await db
      .update(users)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  // Product operations
  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values(product)
      .returning();
    return newProduct;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductsBySeller(sellerId: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(eq(products.sellerId, sellerId))
      .orderBy(desc(products.createdAt));
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(and(eq(products.category, category), eq(products.isAvailable, true)))
      .orderBy(desc(products.createdAt));
  }

  async searchProducts(query: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.isAvailable, true),
          or(
            like(products.name, `%${query}%`),
            like(products.description, `%${query}%`),
            like(products.location, `%${query}%`)
          )
        )
      )
      .orderBy(desc(products.createdAt));
  }

  async updateProductQuantity(id: string, quantity: number): Promise<void> {
    await db
      .update(products)
      .set({ 
        quantity, 
        isAvailable: quantity > 0,
        updatedAt: new Date() 
      })
      .where(eq(products.id, id));
  }

  async markProductUnavailable(id: string): Promise<void> {
    await db
      .update(products)
      .set({ isAvailable: false, updatedAt: new Date() })
      .where(eq(products.id, id));
  }

  async getAvailableProducts(): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(eq(products.isAvailable, true))
      .orderBy(desc(products.createdAt));
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getMessagesBetweenUsers(userId1: string, userId2: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  async getConversations(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(eq(messages.senderId, userId), eq(messages.receiverId, userId))
      )
      .orderBy(desc(messages.createdAt));
  }

  async markMessagesAsRead(senderId: string, receiverId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId))
      );
  }

  // Educational content operations
  async createEducationalContent(content: InsertEducationalContent): Promise<EducationalContent> {
    const [newContent] = await db
      .insert(educationalContent)
      .values(content)
      .returning();
    return newContent;
  }

  async getEducationalContent(): Promise<EducationalContent[]> {
    return await db
      .select()
      .from(educationalContent)
      .where(eq(educationalContent.isPublished, true))
      .orderBy(desc(educationalContent.createdAt));
  }

  async getEducationalContentByCategory(category: string): Promise<EducationalContent[]> {
    return await db
      .select()
      .from(educationalContent)
      .where(
        and(
          eq(educationalContent.category, category),
          eq(educationalContent.isPublished, true)
        )
      )
      .orderBy(desc(educationalContent.createdAt));
  }

  async updateEducationalContent(id: string, content: Partial<InsertEducationalContent>): Promise<EducationalContent | undefined> {
    const [updated] = await db
      .update(educationalContent)
      .set({ ...content, updatedAt: new Date() })
      .where(eq(educationalContent.id, id))
      .returning();
    return updated;
  }

  async deleteEducationalContent(id: string): Promise<void> {
    await db
      .delete(educationalContent)
      .where(eq(educationalContent.id, id));
  }

  // Transaction operations
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getTransactionsByUser(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(
        or(eq(transactions.buyerId, userId), eq(transactions.sellerId, userId))
      )
      .orderBy(desc(transactions.createdAt));
  }

  async updateTransactionStatus(id: string, status: string): Promise<void> {
    await db
      .update(transactions)
      .set({ status, updatedAt: new Date() })
      .where(eq(transactions.id, id));
  }
}

export const storage = new DatabaseStorage();
