import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No file attachment id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { url, name, designationNumber, interactionId, noteId, taskId, transactionNumber, constituentId, donationId, interactionLinkId, taskLinkId } = body
        
        // Check if file attachment exists
        const existingFileAttachment = await prisma.fileAttachment.findUnique({
            where: { id }
        })
        
        if (!existingFileAttachment) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No file attachment found with id: ${id}` 
            }
        }
        
        // Validate related entities exist if IDs are being updated
        if (donationId && donationId !== existingFileAttachment.donationId) {
            const donation = await prisma.donation.findUnique({
                where: { id: donationId }
            })
            
            if (!donation) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No donation found with id: ${donationId}` 
                }
            }
        }
        
        if (interactionLinkId && interactionLinkId !== existingFileAttachment.interactionLinkId) {
            const interaction = await prisma.interaction.findUnique({
                where: { id: interactionLinkId }
            })
            
            if (!interaction) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No interaction found with id: ${interactionLinkId}` 
                }
            }
        }
        
        if (taskLinkId && taskLinkId !== existingFileAttachment.taskLinkId) {
            const task = await prisma.task.findUnique({
                where: { id: taskLinkId }
            })
            
            if (!task) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No task found with id: ${taskLinkId}` 
                }
            }
        }
        
        if (constituentId && constituentId !== existingFileAttachment.constituentId) {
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
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (url !== undefined) updateData.url = url
        if (name !== undefined) updateData.name = name
        if (designationNumber !== undefined) updateData.designationNumber = designationNumber
        if (interactionId !== undefined) updateData.interactionId = interactionId
        if (noteId !== undefined) updateData.noteId = noteId
        if (taskId !== undefined) updateData.taskId = taskId
        if (transactionNumber !== undefined) updateData.transactionNumber = transactionNumber
        if (constituentId !== undefined) updateData.constituentId = constituentId
        if (donationId !== undefined) updateData.donationId = donationId
        if (interactionLinkId !== undefined) updateData.interactionLinkId = interactionLinkId
        if (taskLinkId !== undefined) updateData.taskLinkId = taskLinkId
        
        // Update the file attachment
        const updatedFileAttachment = await prisma.fileAttachment.update({
            where: { id },
            data: updateData,
            include: {
                donation: true,
                interaction: true,
                task: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            fileAttachment: updatedFileAttachment,
            message: 'File attachment updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating file attachment: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

