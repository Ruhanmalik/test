import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const constituentId = query.constituentId as string | undefined
        const donationId = query.donationId as string | undefined
        const interactionLinkId = query.interactionLinkId as string | undefined
        const taskLinkId = query.taskLinkId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (constituentId) {
            where.constituentId = constituentId
        }
        if (donationId) {
            where.donationId = donationId
        }
        if (interactionLinkId) {
            where.interactionLinkId = interactionLinkId
        }
        if (taskLinkId) {
            where.taskLinkId = taskLinkId
        }
        
        // Fetch file attachments with relations
        const fileAttachments = await prisma.fileAttachment.findMany({
            where,
            include: {
                donation: true,
                interaction: true,
                task: true,
                constituent: true
            },
            skip,
            take,
            orderBy: {
                createdDateUtc: 'desc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.fileAttachment.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            fileAttachments,
            pagination: {
                total,
                skip,
                take,
                hasMore: skip + take < total
            }
        }
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error fetching file attachments: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

