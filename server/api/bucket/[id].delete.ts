import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if bucket exists first
            const existingBucket = await prisma.bucket.findUnique({
                where: { id }
            });

            if (!existingBucket) {
                setResponseStatus(event, 404);
                return { error: 'No bucket found with id: ' + id };
            }

            // Delete the bucket
            await prisma.bucket.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Bucket deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No bucket id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting bucket: ' + error };
    }
});

