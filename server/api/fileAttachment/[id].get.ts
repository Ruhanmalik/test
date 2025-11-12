import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const fileAttachment = await prisma.fileAttachment.findUnique({
                where: { id },
                include: { 
                    donation: true,
                    interaction: true,
                    task: true,
                    constituent: true
                } 
            });
            
            if (!fileAttachment) {
                setResponseStatus(event, 404);
                return { error: 'No file attachment found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return fileAttachment;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No file attachment id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching file attachment: ' + error };
    }
});

