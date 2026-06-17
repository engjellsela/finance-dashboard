import { useState } from "react";
import { SearchCompany } from "./welcome/searchCompany";
import { Button } from "~/components/ui/button";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";

export function App() {
    const [symbol, setSymbol] = useState("");
    const [searchSymbol, setSearchSymbol] = useState("");

    return (
        <div>

            <div className="container mx-auto flex flex-row my-5">
                <Field>
                    <Input 
                        id="stock-symbol" 
                        onChange={(e) => setSymbol(e.target.value)} 
                        type="text" 
                        placeholder="Search stock symbol"
                        className="h-12 rounded-none bg-white border-2 border-transparent focus-visible:border-blue-600 focus-visible:ring-0"
                    />
                </Field>

                <Button className="bg-blue-600 text-white rounded-none h-12" onClick={() => setSearchSymbol(symbol)}>Search</Button>
            </div>

            {searchSymbol ? <SearchCompany symbol={searchSymbol} /> : null}
        </div>
    );
};