import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No bucket id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { name, interactionId } = body
        
        // Check if bucket exists
        const existingBucket = await prisma.bucket.findUnique({
            where: { id }
        })
        
        if (!existingBucket) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No bucket found with id: ${id}` 
            }
        }
        
        // Validate interaction exists if interactionId is being updated
        if (interactionId && interactionId !== existingBucket.interactionId) {
            const interaction = await prisma.interaction.findUnique({
                where: { id: interactionId }
            })
            
            if (!interaction) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No interaction found with id: ${interactionId}` 
                }
            }
        }
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (name !== undefined) updateData.name = name
        if (interactionId !== undefined) updateData.interactionId = interactionId
        
        // Update the bucket
        const updatedBucket = await prisma.bucket.update({
            where: { id },
            data: updateData,
            include: {
                interaction: true
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            bucket: updatedBucket,
            message: 'Bucket updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating bucket: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

