/**
 * Admin User Creation Script
 * 
 * This script helps create the first admin user for the RN Traders backend.
 * Run this once to set up your admin account.
 * 
 * Usage:
 * Call the auth/register endpoint with this data, then manually update the role in the database.
 * Or use this script as reference to create an admin user programmatically.
 */

import { authService } from "../services/auth.service.tsx";
import { logger } from "../utils/logger.tsx";

async function createAdminUser() {
  const adminData = {
    email: "admin@rntraders.com", // Change this
    password: "Admin@RNTraders2026", // Change this to a secure password
    name: "RN Traders Admin",
    role: "admin",
  };

  try {
    logger.info("Creating admin user...");
    
    const result = await authService.register(
      adminData.email,
      adminData.password,
      adminData.name,
      adminData.role
    );

    if ("error" in result) {
      logger.error("Failed to create admin user", undefined, { error: result.error });
      return;
    }

    logger.info("✅ Admin user created successfully!");
    console.log("\n===========================================");
    console.log("ADMIN USER CREDENTIALS");
    console.log("===========================================");
    console.log("Email:", adminData.email);
    console.log("Password:", adminData.password);
    console.log("Role:", "admin");
    console.log("User ID:", result.user.id);
    console.log("\n⚠️  IMPORTANT: Save these credentials securely!");
    console.log("⚠️  Change the password after first login!");
    console.log("===========================================\n");
    
    console.log("\nJWT Token (save this):");
    console.log(result.token);
    console.log("\n");
  } catch (error) {
    logger.error("Error creating admin user", error as Error);
  }
}

// Export for use in other scripts
export { createAdminUser };

// If run directly
if (import.meta.main) {
  createAdminUser();
}
