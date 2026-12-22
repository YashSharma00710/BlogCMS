import UserBlogs from "@/components/UserBlogs";

const UserBlogsPage = async ({
    params,
}: {
    params: Promise<{ username: string }>;
}) => {
    const { username } = await params;

    return <UserBlogs username={username} />;
};

export default UserBlogsPage;
