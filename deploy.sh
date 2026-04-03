#!/bin/bash

# RN Traders Backend Deployment Script
# Run this script to deploy your Edge Function to Supabase

set -e

PROJECT_REF="gvdnrxtwzmaxspuoexxg"
FUNCTION_NAME="make-server-9d24831e"

echo "🚀 RN Traders Backend Deployment"
echo "================================="
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed!"
    echo "   Install it with: npm install -g supabase"
    exit 1
fi

echo "✅ Supabase CLI found"
echo ""

# Check if logged in
echo "🔐 Checking Supabase authentication..."
if ! supabase projects list &> /dev/null; then
    echo "❌ Not logged in to Supabase"
    echo "   Run: supabase login"
    exit 1
fi

echo "✅ Authenticated"
echo ""

# Link project
echo "🔗 Linking to project $PROJECT_REF..."
supabase link --project-ref $PROJECT_REF

echo ""
echo "⚙️  Setting up environment variables..."
echo ""

# Prompt for secrets
read -p "Enter your RESEND_API_KEY (or press Enter to skip): " RESEND_KEY
if [ ! -z "$RESEND_KEY" ]; then
    supabase secrets set RESEND_API_KEY="$RESEND_KEY"
    echo "✅ RESEND_API_KEY set"
fi

read -p "Generate random JWT_SECRET? (y/n): " GENERATE_JWT
if [ "$GENERATE_JWT" = "y" ] || [ "$GENERATE_JWT" = "Y" ]; then
    JWT_SECRET=$(openssl rand -base64 32)
    supabase secrets set JWT_SECRET="$JWT_SECRET"
    echo "✅ JWT_SECRET generated and set"
fi

echo ""
echo "📦 Deploying Edge Function: $FUNCTION_NAME"
echo ""

# Deploy function
supabase functions deploy $FUNCTION_NAME --no-verify-jwt

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🔍 Testing deployment..."
echo ""

# Test health endpoint
HEALTH_URL="https://$PROJECT_REF.supabase.co/functions/v1/$FUNCTION_NAME/health"
echo "Testing: $HEALTH_URL"
RESPONSE=$(curl -s $HEALTH_URL)

if echo "$RESPONSE" | grep -q "\"status\":\"ok\""; then
    echo "✅ Health check passed!"
    echo "$RESPONSE"
else
    echo "❌ Health check failed!"
    echo "$RESPONSE"
    exit 1
fi

echo ""
echo "🎉 Deployment successful!"
echo ""
echo "📝 Next steps:"
echo "   1. Test the contact form"
echo "   2. Create your first admin user"
echo "   3. Start adding content via CMS"
echo ""
echo "📚 View API documentation: /supabase/functions/server/API_EXAMPLES.md"
echo "🔗 API Base URL: https://$PROJECT_REF.supabase.co/functions/v1/$FUNCTION_NAME"
echo ""
