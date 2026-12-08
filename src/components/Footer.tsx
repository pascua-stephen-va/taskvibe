import React from 'react';

interface FooterProps {
  workspaceDomain?: string;
}

export const Footer: React.FC<FooterProps> = ({
  workspaceDomain = 'tasks.webvi.be',
}) => {
  return (
    <footer className="h-9 shrink-0 px-3 sm:px-6 bg-white dark:bg-[#111827] border-t border-[#E2E8F0] dark:border-[#273549] flex items-center justify-between gap-3 text-[11.5px] sm:text-[12px] text-[#475569] dark:text-[#94A3B8]">
      <div className="truncate min-w-0">
        Workspace synced <span aria-hidden="true">•</span> {workspaceDomain}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="whitespace-nowrap">Powered by</span>
        <a
          href="https://webvi.be"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit WebVibe website (opens in a new tab)"
          className="inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] rounded-xs"
        >
          <img
            src="./assets/aistudio/exec-6b6f185a-5fff-4c94-8447-84a591aa78a3-Square-transparent_dffba87a.png"
            alt="WebVibe"
            className="h-6 sm:h-7 w-auto object-contain block dark:hidden select-none"
          />
          <img
            src="./assets/aistudio/exec-d9059ba5-a3ce-429b-ab22-eef05f2ac084-square-transparent_753df4cd.png"
            alt="WebVibe"
            className="h-6 sm:h-7 w-auto object-contain hidden dark:block select-none"
          />
        </a>
      </div>
    </footer>
  );
};
