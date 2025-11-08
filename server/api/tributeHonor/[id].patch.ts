import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No tribute honor id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { tributeId, constituentId, note } = body
        
        // Check if tribute honor exists
        const existingTributeHonor = await prisma.tributeHonor.findUnique({
            where: { id }
        })
        
        if (!existingTributeHonor) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No tribute honor found with id: ${id}` 
            }
        }
        
        // Validate tribute exists if tributeId is being updated
        if (tributeId && tributeId !== existingTributeHonor.tributeId) {
            const tribute = await prisma.tribute.findUnique({
                where: { id: tributeId }
            })
            
            if (!tribute) {
                setResponseStatus(event, 404)
                return { 
                    success: false,
                    error: `No tribute found with id: ${tributeId}` 
                }
            }
        }
        
        // Validate constituent exists if constituentId is being updated
        if (constituentId && constituentId !== existingTributeHonor.constituentId) {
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
        if (tributeId !== undefined) updateData.tributeId = tributeId
        if (constituentId !== undefined) updateData.constituentId = constituentId
        if (note !== undefined) updateData.note = note
        
        // Update the tribute honor
        const updatedTributeHonor = await prisma.tributeHonor.update({
            where: { id },
            data: updateData,
            include: {
                tribute: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            tributeHonor: updatedTributeHonor,
            message: 'Tribute honor updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating tribute honor: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

