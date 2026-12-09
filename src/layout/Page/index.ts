import { Page as PageComponent } from './Page';
import { Content, Title } from './Content';

/**
 * Page shell: a `main` element with a `Page.Content` body and an optional `Page.Title` heading before it.
 * Without a title the frame is unchanged; the page then has no level-1 heading, so supply one elsewhere if the page needs it.
 *
 * @example
 * ```tsx
 * <Page>
 *   <Page.Title>Invoices</Page.Title>
 *   <Page.Content>
 *     <InvoiceList />
 *   </Page.Content>
 * </Page>
 * ```
 *
 * @intent page, app page, page shell
 */
export const Page = Object.assign(PageComponent, {
  Title,
  Content,
});
