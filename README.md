# MagicWave Studio

A professional Next.js application for managing and displaying Marathi wedding invitation video templates. Built with modern web technologies and optimized for performance, security, and scalability.

## 🚀 Features

- **Video Template Management**: Upload and manage wedding invitation video templates
- **Cloud Storage**: Integrated with Cloudinary for optimized media storage
- **Database**: MongoDB Atlas for reliable data persistence
- **Authentication**: Secure admin authentication with NextAuth.js
- **Performance**: Optimized with caching, lazy loading, and code splitting
- **Security**: Comprehensive security headers and validation
- **Responsive Design**: Mobile-first responsive design
- **SEO Optimized**: Built-in SEO optimizations

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: NextAuth.js with Google OAuth
- **File Storage**: Cloudinary
- **UI Components**: Radix UI + Custom Components
- **Animations**: Framer Motion
- **Validation**: Zod
- **Logging**: Custom logger with structured logging

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB Atlas account
- Cloudinary account
- Google OAuth credentials

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd magicwave-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env.local
   ```
   
   Fill in your environment variables in `.env.local`:
   ```env
   # Database
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/magicwave-studio
   
   # NextAuth.js
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-super-secret-key-here
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   
   # Admin Configuration
   ADMIN_EMAIL=admin@yourdomain.com
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Set environment variables** in Vercel dashboard
3. **Deploy** - Vercel will automatically build and deploy

### Docker

1. **Build the Docker image**
   ```bash
   docker build -t magicwave-studio .
   ```

2. **Run the container**
   ```bash
   docker run -p 3000:3000 magicwave-studio
   ```

### Manual Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── admin/             # Admin pages
│   ├── templates/         # Template pages
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── admin/            # Admin-specific components
├── lib/                  # Utility libraries
│   ├── cloudinary.ts     # Cloudinary configuration
│   ├── mongodb.ts        # Database connection
│   ├── validation.ts     # Zod schemas
│   ├── rate-limit.ts     # Rate limiting
│   └── logger.ts         # Logging utility
├── models/               # Database models
└── types/                # TypeScript type definitions
```

## 🔒 Security Features

- **Authentication**: JWT-based authentication with NextAuth.js
- **Authorization**: Role-based access control (Admin only)
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Comprehensive input validation with Zod
- **Security Headers**: CSP, HSTS, and other security headers
- **File Validation**: Strict file type and size validation
- **Error Handling**: Secure error handling without information leakage

## ⚡ Performance Optimizations

- **Image Optimization**: Next.js Image component with Cloudinary
- **Code Splitting**: Automatic code splitting and lazy loading
- **Caching**: API response caching and static asset caching
- **Bundle Optimization**: Webpack optimizations and tree shaking
- **CDN**: Cloudinary CDN for media delivery
- **Compression**: Gzip compression enabled

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run type-check` - Run TypeScript type checking
- `npm run clean` - Clean build artifacts

### Code Quality

- **ESLint**: Configured with Next.js recommended rules
- **TypeScript**: Strict type checking enabled
- **Prettier**: Code formatting (configure as needed)
- **Husky**: Git hooks for code quality (optional)

## 📊 Monitoring & Logging

- **Structured Logging**: Custom logger with different log levels
- **Error Tracking**: Error boundaries and comprehensive error handling
- **Performance Monitoring**: Built-in Next.js analytics
- **Database Monitoring**: MongoDB Atlas monitoring

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `NEXTAUTH_URL` | Application URL | Yes |
| `NEXTAUTH_SECRET` | JWT secret key | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes |
| `ADMIN_EMAIL` | Admin user email | Yes |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |

### File Upload Limits

- **Video Files**: 200MB max
- **Image Files**: 10MB max
- **XML Files**: 2MB max

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@magicwave-studio.com or create an issue in the repository.

## 🔄 Updates

- **v1.0.0**: Initial release with core functionality
- **v1.1.0**: Performance optimizations and security improvements
- **v1.2.0**: Enhanced error handling and logging

---

Built with ❤️ using Next.js and modern web technologies.