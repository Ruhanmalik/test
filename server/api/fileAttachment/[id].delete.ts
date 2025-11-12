import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if file attachment exists first
            const existingFileAttachment = await prisma.fileAttachment.findUnique({
                where: { id }
            });

            if (!existingFileAttachment) {
                setResponseStatus(event, 404);
                return { error: 'No file attachment found with id: ' + id };
            }

            // Delete the file attachment
            await prisma.fileAttachment.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'File attachment deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No file attachment id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting file attachment: ' + error };
    }
});

