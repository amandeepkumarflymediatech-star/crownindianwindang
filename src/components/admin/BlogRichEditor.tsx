"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  GeneralHtmlSupport,
  Heading,
  HorizontalLine,
  Image,
  ImageInsertViaUrl,
  Italic,
  Link,
  List,
  Paragraph,
  SourceEditing,
  Table,
  TableToolbar,
  Underline,
  Undo,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

export function BlogRichEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  return (
    <div className="crown-ck-wrap rounded-xl border border-[#1a2d1f]/15 bg-white">
      <style>{`
        .crown-ck-wrap .ck.ck-editor__main > .ck-editor__editable {
          height: 175px;
          min-height: 175px;
          max-height: 175px;
          overflow-y: auto;
          font-size: 13px;
          line-height: 1.55;
        }
        .crown-ck-wrap .ck.ck-toolbar {
          border-top-left-radius: 0.75rem;
          border-top-right-radius: 0.75rem;
          border-color: transparent;
          border-bottom: 1px solid rgba(26, 45, 31, 0.12);
          background: #faf7f0;
        }
        .crown-ck-wrap .ck.ck-editor__editable:not(.ck-editor__nested-editable) {
          border-bottom-left-radius: 0.75rem;
          border-bottom-right-radius: 0.75rem;
          border-color: transparent;
          box-shadow: none;
        }
        .crown-ck-wrap .ck-source-editing-area textarea {
          height: 175px;
          max-height: 175px;
          overflow-y: auto;
          font-size: 12px;
        }
      `}</style>
      <CKEditor
        editor={ClassicEditor}
        data={value}
        onChange={(_event, editor) => {
          onChange(editor.getData());
        }}
        config={{
          licenseKey: "GPL",
          plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            Link,
            List,
            BlockQuote,
            Table,
            TableToolbar,
            Image,
            ImageInsertViaUrl,
            Alignment,
            HorizontalLine,
            SourceEditing,
            GeneralHtmlSupport,
            Undo,
          ],
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "link",
            "|",
            "bulletedList",
            "numberedList",
            "alignment",
            "|",
            "blockQuote",
            "insertTable",
            "insertImage",
            "horizontalLine",
            "|",
            "sourceEditing",
            "|",
            "undo",
            "redo",
          ],
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              {
                model: "heading2",
                view: "h2",
                title: "Heading 2",
                class: "ck-heading_heading2",
              },
              {
                model: "heading3",
                view: "h3",
                title: "Heading 3",
                class: "ck-heading_heading3",
              },
            ],
          },
          table: {
            contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
          },
          htmlSupport: {
            allow: [
              {
                name: /.*/,
                attributes: true,
                classes: true,
                styles: true,
              },
            ],
          },
          placeholder: "Write your blog article here...",
        }}
      />
    </div>
  );
}
