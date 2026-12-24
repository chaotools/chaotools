import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Tool } from '@chaotools/types';
import { rememberRecentTool } from '@/hooks/useRecentTools';
import { HubIcon } from './HubIcon';

interface ToolCardProps {
  tool: Tool;
  categoryName?: string;
  isSaved?: boolean;
  onToggleSave?: (toolId: string) => void;
  index?: number;
}

export const ToolCard = memo<ToolCardProps>(function ToolCard({ tool, categoryName, isSaved = false, onToggleSave }) {
  const iconSrc = tool.thumbnail || tool.icon || '•';
  const isEmoji = /^\p{Emoji}/u.test(iconSrc);

  return (
    <article className="tool-card" data-category={tool.categories[0]}>
      <Link
        to={`/tool/${tool.id}`}
        className="tool-card__main"
        aria-label={`打开 ${tool.name}`}
        onClick={() => rememberRecentTool(tool.id)}
      >
        <div className="tool-card__heading">
          <div className="tool-card__icon" aria-hidden="true">
            {isEmoji ? <span className="tool-card__emoji">{iconSrc}</span> : <img src={iconSrc} alt="" loading="lazy" width={40} height={40} />}
          </div>
          <div className="tool-card__labels">
            <span className="tool-card__category">{categoryName || tool.categories[0] || '工具'}</span>
            <h3 className="tool-card__name">{tool.name}</h3>
          </div>
        </div>
        <p className="tool-card__desc">{tool.description}</p>
        <div className="tool-card__footer">
          <div className="tool-card__tags">
            {tool.tags.slice(0, 2).map((tag) => <span key={tag} className="badge">{tag}</span>)}
          </div>
          <span className="tool-card__open">打开 <HubIcon name="arrow" width={15} height={15} /></span>
        </div>
      </Link>
      {onToggleSave && (
        <button
          type="button"
          className={`tool-card__save ${isSaved ? 'tool-card__save--active' : ''}`}
          onClick={() => onToggleSave(tool.id)}
          aria-label={isSaved ? `取消收藏 ${tool.name}` : `收藏 ${tool.name}`}
          aria-pressed={isSaved}
          title={isSaved ? '取消收藏' : '收藏'}
        >
          <HubIcon name="bookmark" width={18} height={18} />
        </button>
      )}
    </article>
  );
});
