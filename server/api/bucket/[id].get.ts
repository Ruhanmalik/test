import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const bucket = await prisma.bucket.findUnique({
                where: { id },
                include: { 
                    interaction: true
                } 
            });
            
            if (!bucket) {
                setResponseStatus(event, 404);
                return { error: 'No bucket found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return bucket;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No bucket id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching bucket: ' + error };
    }
});

