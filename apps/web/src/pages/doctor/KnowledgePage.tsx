import React from 'react';
import KnowledgePage from '../admin/KnowledgePage';

// 复用 KnowledgePage，但在实际业务中可能权限不同，或者展示侧重点不同
// 这里暂时直接复用 Admin 的 KnowledgePage，因为它本身就是查阅性质的

const DoctorKnowledgePage: React.FC = () => {
    return (
        <div>
            {/* 可以在这里添加医生特有的 Header 或者筛选条件 */}
            <KnowledgePage />
        </div>
    );
};

export default DoctorKnowledgePage;
