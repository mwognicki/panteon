import {describe,it,expect} from "vitest"; // @todo Register globals
import {nullMap} from "@panteon/gateway/shared/utils/null.utils";

describe("null utils", () => {
    it('should work', () => {
        expect(nullMap({
            lastname: null,
        }, {
            firstname: "John",
            lastname: "Doe",
        })).toMatchObject({
            lastname: undefined,
        })
        expect(nullMap({
            lastname: undefined,
        }, {
            firstname: "John",
            lastname: "Doe",
        })).toMatchObject({
            lastname: "Doe",
        })
        expect(nullMap({
            lastname: null,
            firstname: "Jane"
        }, {
            firstname: "John",
            lastname: "Doe",
        })).toMatchObject({
            lastname: undefined,
            firstname: "Jane",
        })
    });
})