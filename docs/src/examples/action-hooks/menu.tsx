import { useCopy, useDownload, useShare } from '@ksojecki/purpose-ui/actions';
import { Dropdown, Menu, MenuButton, MenuItem } from '@ksojecki/purpose-ui/navigation';

const RECIPE_URL = 'https://example.com/recipes/1';

function buildCsv() {
  return Promise.resolve(new Blob(['step,minutes\nmix,5\nfry,10\n'], { type: 'text/csv' }));
}

export default function ActionHooksMenu() {
  const share = useShare();
  const copy = useCopy({ copiedLabel: 'Link copied' });
  const download = useDownload();

  return (
    <>
      <Dropdown closeOnSelect trigger="Recipe actions" triggerPurpose="utility">
        <Menu>
          <MenuItem>
            <MenuButton onClick={() => void share.run({ title: 'Pancakes', url: RECIPE_URL })}>
              Share
            </MenuButton>
          </MenuItem>
          <MenuItem>
            <MenuButton onClick={() => void copy.run(RECIPE_URL)}>Copy link</MenuButton>
          </MenuItem>
          <MenuItem>
            <MenuButton
              onClick={() => void download.run({ filename: 'pancakes.csv', getFile: buildCsv })}
            >
              Download CSV
            </MenuButton>
          </MenuItem>
        </Menu>
      </Dropdown>
      {share.liveRegion}
      {copy.liveRegion}
      {download.liveRegion}
    </>
  );
}
