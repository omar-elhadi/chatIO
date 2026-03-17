// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
    console.log("🌱 Seeding database...");
    // Create sample users
    const user1 = await prisma.user.upsert({
        where: { email: "alice@example.com" },
        update: {},
        create: {
            email: "alice@example.com",
            username: "alice",
            passwordHash: "hash_placeholder", // Will be replaced with real hash
            avatar: "https://i.pravatar.cc/150?img=1",
            bio: "Hello, I'm Alice!",
        },
    });
    const user2 = await prisma.user.upsert({
        where: { email: "bob@example.com" },
        update: {},
        create: {
            email: "bob@example.com",
            username: "bob",
            passwordHash: "hash_placeholder",
            avatar: "https://i.pravatar.cc/150?img=2",
            bio: "Hi, I'm Bob!",
        },
    });
    // Create sample room
    const room = await prisma.room.upsert({
        where: { name: "general" },
        update: {},
        create: {
            name: "general",
            description: "General discussion",
            ownerId: user1.id,
            isPrivate: false,
        },
    });
    // Add users to room
    await prisma.userRoom.createMany({
        data: [
            { userId: user1.id, roomId: room.id },
            { userId: user2.id, roomId: room.id },
        ],
        skipDuplicates: true,
    });
    // Create sample message
    await prisma.message.create({
        data: {
            content: "Welcome to the general chat!",
            userId: user1.id,
            roomId: room.id,
        },
    });
    console.log("✅ Database seeded successfully!");
    console.log(`   - Created users: ${user1.username}, ${user2.username}`);
    console.log(`   - Created room: ${room.name}`);
}
main()
    .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
