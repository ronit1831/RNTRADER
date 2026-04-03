import * as kv from "../kv_store.tsx";
import { dbKeys } from "../config/constants.tsx";

// Base interface for all CMS entities
interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface Product extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  category: string;
  price?: number;
  inStock: boolean;
  images: string[];
  specifications?: Record<string, string>;
  tags: string[];
  featured: boolean;
}

export interface Blog extends BaseEntity {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage?: string;
  author: string;
  published: boolean;
  tags: string[];
  views: number;
}

export interface Testimonial extends BaseEntity {
  name: string;
  company?: string;
  position?: string;
  content: string;
  rating: number;
  image?: string;
  featured: boolean;
}

export interface Project extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  client?: string;
  category: string;
  images: string[];
  completedAt?: string;
  featured: boolean;
}

class CMSService {
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // =======================
  // PRODUCTS
  // =======================
  async createProduct(data: Omit<Product, "id" | "createdAt" | "updatedAt">, userId?: string): Promise<Product> {
    const id = this.generateId();
    const product: Product = {
      ...data,
      id,
      slug: data.slug || this.generateSlug(data.title),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userId,
    };

    await kv.set(`${dbKeys.products}${id}`, product);
    return product;
  }

  async getProduct(id: string): Promise<Product | null> {
    const product = await kv.get(`${dbKeys.products}${id}`);
    return product as Product | null;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await kv.getByPrefix(dbKeys.products);
    const product = products.find(item => item.value.slug === slug);
    return product ? product.value as Product : null;
  }

  async getAllProducts(filters?: { category?: string; featured?: boolean }): Promise<Product[]> {
    let products = await kv.getByPrefix(dbKeys.products);
    let items = products.map(item => item.value as Product);

    if (filters?.category) {
      items = items.filter(p => p.category === filters.category);
    }

    if (filters?.featured !== undefined) {
      items = items.filter(p => p.featured === filters.featured);
    }

    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateProduct(id: string, updates: Partial<Omit<Product, "id" | "createdAt">>): Promise<Product | null> {
    const product = await this.getProduct(id);
    if (!product) return null;

    const updatedProduct = {
      ...product,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`${dbKeys.products}${id}`, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    await kv.del(`${dbKeys.products}${id}`);
    return true;
  }

  // =======================
  // BLOGS
  // =======================
  async createBlog(data: Omit<Blog, "id" | "createdAt" | "updatedAt" | "views">, userId?: string): Promise<Blog> {
    const id = this.generateId();
    const blog: Blog = {
      ...data,
      id,
      slug: data.slug || this.generateSlug(data.title),
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userId,
    };

    await kv.set(`${dbKeys.blogs}${id}`, blog);
    return blog;
  }

  async getBlog(id: string): Promise<Blog | null> {
    const blog = await kv.get(`${dbKeys.blogs}${id}`);
    return blog as Blog | null;
  }

  async getBlogBySlug(slug: string): Promise<Blog | null> {
    const blogs = await kv.getByPrefix(dbKeys.blogs);
    const blog = blogs.find(item => item.value.slug === slug);
    
    if (blog) {
      // Increment view count
      const blogData = blog.value as Blog;
      const updated = { ...blogData, views: blogData.views + 1 };
      await kv.set(`${dbKeys.blogs}${blogData.id}`, updated);
      return updated;
    }
    
    return null;
  }

  async getAllBlogs(filters?: { published?: boolean; tag?: string }): Promise<Blog[]> {
    let blogs = await kv.getByPrefix(dbKeys.blogs);
    let items = blogs.map(item => item.value as Blog);

    if (filters?.published !== undefined) {
      items = items.filter(b => b.published === filters.published);
    }

    if (filters?.tag) {
      items = items.filter(b => b.tags.includes(filters.tag));
    }

    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateBlog(id: string, updates: Partial<Omit<Blog, "id" | "createdAt" | "views">>): Promise<Blog | null> {
    const blog = await this.getBlog(id);
    if (!blog) return null;

    const updatedBlog = {
      ...blog,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`${dbKeys.blogs}${id}`, updatedBlog);
    return updatedBlog;
  }

  async deleteBlog(id: string): Promise<boolean> {
    await kv.del(`${dbKeys.blogs}${id}`);
    return true;
  }

  // =======================
  // TESTIMONIALS
  // =======================
  async createTestimonial(data: Omit<Testimonial, "id" | "createdAt" | "updatedAt">, userId?: string): Promise<Testimonial> {
    const id = this.generateId();
    const testimonial: Testimonial = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userId,
    };

    await kv.set(`${dbKeys.testimonials}${id}`, testimonial);
    return testimonial;
  }

  async getTestimonial(id: string): Promise<Testimonial | null> {
    const testimonial = await kv.get(`${dbKeys.testimonials}${id}`);
    return testimonial as Testimonial | null;
  }

  async getAllTestimonials(featured?: boolean): Promise<Testimonial[]> {
    let testimonials = await kv.getByPrefix(dbKeys.testimonials);
    let items = testimonials.map(item => item.value as Testimonial);

    if (featured !== undefined) {
      items = items.filter(t => t.featured === featured);
    }

    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateTestimonial(id: string, updates: Partial<Omit<Testimonial, "id" | "createdAt">>): Promise<Testimonial | null> {
    const testimonial = await this.getTestimonial(id);
    if (!testimonial) return null;

    const updatedTestimonial = {
      ...testimonial,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`${dbKeys.testimonials}${id}`, updatedTestimonial);
    return updatedTestimonial;
  }

  async deleteTestimonial(id: string): Promise<boolean> {
    await kv.del(`${dbKeys.testimonials}${id}`);
    return true;
  }

  // =======================
  // PROJECTS
  // =======================
  async createProject(data: Omit<Project, "id" | "createdAt" | "updatedAt">, userId?: string): Promise<Project> {
    const id = this.generateId();
    const project: Project = {
      ...data,
      id,
      slug: data.slug || this.generateSlug(data.title),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userId,
    };

    await kv.set(`${dbKeys.projects}${id}`, project);
    return project;
  }

  async getProject(id: string): Promise<Project | null> {
    const project = await kv.get(`${dbKeys.projects}${id}`);
    return project as Project | null;
  }

  async getProjectBySlug(slug: string): Promise<Project | null> {
    const projects = await kv.getByPrefix(dbKeys.projects);
    const project = projects.find(item => item.value.slug === slug);
    return project ? project.value as Project : null;
  }

  async getAllProjects(filters?: { category?: string; featured?: boolean }): Promise<Project[]> {
    let projects = await kv.getByPrefix(dbKeys.projects);
    let items = projects.map(item => item.value as Project);

    if (filters?.category) {
      items = items.filter(p => p.category === filters.category);
    }

    if (filters?.featured !== undefined) {
      items = items.filter(p => p.featured === filters.featured);
    }

    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateProject(id: string, updates: Partial<Omit<Project, "id" | "createdAt">>): Promise<Project | null> {
    const project = await this.getProject(id);
    if (!project) return null;

    const updatedProject = {
      ...project,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`${dbKeys.projects}${id}`, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: string): Promise<boolean> {
    await kv.del(`${dbKeys.projects}${id}`);
    return true;
  }
}

export const cmsService = new CMSService();