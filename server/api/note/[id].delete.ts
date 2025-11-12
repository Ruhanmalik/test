import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if note exists first
            const existingNote = await prisma.note.findUnique({
                where: { id }
            });

            if (!existingNote) {
                setResponseStatus(event, 404);
                return { error: 'No note found with id: ' + id };
            }

            // Delete the note
            await prisma.note.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Note deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No note id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting note: ' + error };
    }
});

