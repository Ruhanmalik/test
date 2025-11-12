import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No note id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { note, constituentId, createdName } = body
        
        // Check if note exists
        const existingNote = await prisma.note.findUnique({
            where: { id }
        })
        
        if (!existingNote) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No note found with id: ${id}` 
            }
        }
        
        // Validate constituent exists if constituentId is being updated
        if (constituentId !== undefined && constituentId !== existingNote.constituentId) {
            if (constituentId) {
                const constituent = await prisma.constituent.findUnique({
                    where: { id: constituentId }
                })
                
                if (!constituent) {
                    setResponseStatus(event, 404)
                    return { 
                        success: false,
                        error: `No constituent found with id: ${constituentId}` 
                    }
                }
            }
        }
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (note !== undefined) updateData.note = note
        if (constituentId !== undefined) updateData.constituentId = constituentId || null
        if (createdName !== undefined) updateData.createdName = createdName
        
        // Update the note
        const updatedNote = await prisma.note.update({
            where: { id },
            data: updateData,
            include: {
                constituent: true
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            note: updatedNote,
            message: 'Note updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating note: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

