import { setResponseStatus, getRouterParam, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')
    
    try {
        if (!id) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'No relationship id provided' 
            }
        }
        
        // Get request body
        const body = await readBody(event)
        const { accountNumber1, accountNumber2, role1, role2, relationshipRole, isActive, note, lastModifiedName } = body
        
        // Check if relationship exists
        const existingRelationship = await prisma.relationship.findUnique({
            where: { id }
        })
        
        if (!existingRelationship) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No relationship found with id: ${id}` 
            }
        }
        
        // Build update data object (only include fields that are provided)
        const updateData: any = {}
        if (accountNumber1 !== undefined) updateData.accountNumber1 = accountNumber1
        if (accountNumber2 !== undefined) updateData.accountNumber2 = accountNumber2
        if (role1 !== undefined) updateData.role1 = role1
        if (role2 !== undefined) updateData.role2 = role2
        if (relationshipRole !== undefined) updateData.relationshipRole = relationshipRole
        if (isActive !== undefined) updateData.isActive = isActive
        if (note !== undefined) updateData.note = note
        if (lastModifiedName !== undefined) updateData.lastModifiedName = lastModifiedName
        
        // Update lastModifiedDate if any field is being updated
        if (Object.keys(updateData).length > 0) {
            updateData.lastModifiedDate = new Date()
        }
        
        // Update the relationship
        const updatedRelationship = await prisma.relationship.update({
            where: { id },
            data: updateData
        })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            relationship: updatedRelationship,
            message: 'Relationship updated successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error updating relationship: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

