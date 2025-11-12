import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { url, name, designationNumber, interactionId, noteId, taskId, transactionNumber, constituentId, donationId, interactionLinkId, taskLinkId } = body
        
        // Validate required fields
        if (!url) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'URL is required' 
            }
        }
        
        // Validate related entities exist if IDs are provided
        if (donationId) {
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
        
        if (interactionLinkId) {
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
        
        if (taskLinkId) {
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
        
        // Create the file attachment
        const fileAttachment = await prisma.fileAttachment.create({
            data: {
                url,
                name: name || null,
                designationNumber: designationNumber || null,
                interactionId: interactionId || null,
                noteId: noteId || null,
                taskId: taskId || null,
                transactionNumber: transactionNumber || null,
                constituentId: constituentId || null,
                donationId: donationId || null,
                interactionLinkId: interactionLinkId || null,
                taskLinkId: taskLinkId || null
            },
            include: {
                donation: true,
                interaction: true,
                task: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            fileAttachment,
            message: 'File attachment created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating file attachment: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

